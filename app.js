(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const { site, photos } = data;
  let activeCategory = "Semua";
  let activeCamera = "Semua";
  let galleryViewMode = "grid";
  let spiralAngle = 0;
  let filteredPhotos = [...photos];
  let currentIndex = -1;
  let lastTriggerEl = null;
  let lastMenuTriggerEl = null;
  let touchStartX = 0;
  let soundEnabled = true;
  let isLightboxZoomed = false;
  let slideshowTimer = null;

  const siteHeaderEl = document.getElementById("site-header");
  const scrollProgressEl = document.getElementById("scroll-progress");
  const navPillLinksEl = document.getElementById("nav-pill-links");
  const navIndicatorEl = document.getElementById("nav-pill-indicator");
  const navItems = Array.from(document.querySelectorAll(".nav-pill-item[data-nav-section]"));
  const menuToggleBtn = document.getElementById("menu-toggle");
  const soundToggleBtn = document.getElementById("sound-toggle");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const cameraFilterBarEl = document.getElementById("camera-filter-bar");
  const viewSwitcherEl = document.getElementById("view-switcher");
  const lbSlideshowToggleBtn = document.getElementById("lb-slideshow-toggle");
  const lbSlideshowFillEl = document.getElementById("lb-slideshow-fill");
  const lbZoomToggleBtn = document.getElementById("lb-zoom-toggle");
  const lbCopyLinkBtn = document.getElementById("lb-copy-link");
  const lbFigureEl = document.getElementById("lb-figure");
  const lbCameraHudEl = document.getElementById("lb-camera-hud");

  function getThumbSrc(photo) {
    if (photo.thumbSrc) return photo.thumbSrc;
    if (photo.src && /^assets\/photos\/foto-\d+\.jpg$/i.test(photo.src)) {
      return photo.src.replace("assets/photos/", "assets/thumbs/").replace(/\.jpg$/i, ".webp");
    }
    return photo.src;
  }
  const orbBlueEl = document.getElementById("orb-blue");
  const orbPurpleEl = document.getElementById("orb-purple");
  const overlayMenuEl = document.getElementById("overlay-menu");
  const menuCloseBtn = document.getElementById("menu-close");

  const overlayNameEl = document.getElementById("overlay-name");
  const overlayBioEl = document.getElementById("overlay-bio");
  const overlayLocationEl = document.getElementById("overlay-location");
  const overlayGearEl = document.getElementById("overlay-gear");
  const overlaySocialLinkEl = document.getElementById("overlay-social-link");

  const heroTitleEl = document.getElementById("hero-title");
  const heroSubtitleEl = document.getElementById("hero-subtitle");
  const heroSocialCtaEl = document.getElementById("hero-social-cta");
  const marqueeStageEl = document.getElementById("marquee-stage");
  const marqueeToggleBtn = document.getElementById("marquee-toggle");
  const marqueeCol1El = document.getElementById("marquee-col-1");
  const marqueeCol2El = document.getElementById("marquee-col-2");

  const filterBarEl = document.getElementById("filter-bar");
  const categoryDropdownLabelEl = document.getElementById("category-dropdown-label");
  const cameraDropdownLabelEl = document.getElementById("camera-dropdown-label");
  const viewDropdownLabelEl = document.getElementById("view-dropdown-label");
  const photoCountEl = document.getElementById("photo-count");
  const galleryGridEl = document.getElementById("gallery-grid");

  const portraitFrameEl = document.getElementById("portrait-frame");
  const portraitImgEl = document.getElementById("photographer-portrait");
  const aboutHeadingEl = document.getElementById("about-heading");
  const aboutBioEl = document.getElementById("about-bio");
  const aboutLocationEl = document.getElementById("about-location");
  const aboutFocusEl = document.getElementById("about-focus");
  const aboutGearEl = document.getElementById("about-gear");
  const socialLinksEl = document.getElementById("social-links");
  const footerCopyEl = document.getElementById("footer-copy");

  const lightboxEl = document.getElementById("lightbox");
  const lbCounterEl = document.getElementById("lb-counter");
  const lbImageEl = document.getElementById("lb-image");
  const lbCategoryEl = document.getElementById("lb-category");
  const lbTitleEl = document.getElementById("lb-title");
  const lbLocationDateEl = document.getElementById("lb-location-date");
  const lbStoryEl = document.getElementById("lb-story");
  const lbExifGridEl = document.getElementById("lb-exif-grid");
  const lbPrevBtn = document.getElementById("lb-prev");
  const lbNextBtn = document.getElementById("lb-next");
  const lbCloseBtn = document.getElementById("lb-close");
  const lbThemeToggleBtn = document.getElementById("lb-theme-toggle");

  function isSafeHref(href) {
    if (!href) return false;
    return /^(https?:|mailto:|#)/i.test(href.trim());
  }

  let igIconSeq = 0;

  function createInstagramIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const gradId = `ig-grad-${++igIconSeq}`;
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "social-icon");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    const defs = document.createElementNS(ns, "defs");
    const grad = document.createElementNS(ns, "linearGradient");
    grad.setAttribute("id", gradId);
    grad.setAttribute("x1", "2");
    grad.setAttribute("y1", "22");
    grad.setAttribute("x2", "22");
    grad.setAttribute("y2", "2");
    grad.setAttribute("gradientUnits", "userSpaceOnUse");

    [
      ["0%", "#feda75"],
      ["25%", "#fa7e1e"],
      ["52%", "#d62976"],
      ["76%", "#962fbf"],
      ["100%", "#4f5bd5"]
    ].forEach(([offset, color]) => {
      const stop = document.createElementNS(ns, "stop");
      stop.setAttribute("offset", offset);
      stop.setAttribute("stop-color", color);
      grad.appendChild(stop);
    });
    defs.appendChild(grad);

    const bg = document.createElementNS(ns, "rect");
    bg.setAttribute("x", "1.5");
    bg.setAttribute("y", "1.5");
    bg.setAttribute("width", "21");
    bg.setAttribute("height", "21");
    bg.setAttribute("rx", "6");
    bg.setAttribute("fill", `url(#${gradId})`);

    const innerRect = document.createElementNS(ns, "rect");
    innerRect.setAttribute("x", "5.2");
    innerRect.setAttribute("y", "5.2");
    innerRect.setAttribute("width", "13.6");
    innerRect.setAttribute("height", "13.6");
    innerRect.setAttribute("rx", "3.8");
    innerRect.setAttribute("stroke", "#ffffff");
    innerRect.setAttribute("stroke-width", "1.65");

    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "3.2");
    circle.setAttribute("stroke", "#ffffff");
    circle.setAttribute("stroke-width", "1.65");

    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", "15.8");
    dot.setAttribute("cy", "8.2");
    dot.setAttribute("r", "0.95");
    dot.setAttribute("fill", "#ffffff");

    svg.appendChild(defs);
    svg.appendChild(bg);
    svg.appendChild(innerRect);
    svg.appendChild(circle);
    svg.appendChild(dot);
    return svg;
  }

  function setSocialLinkContent(el, label, href) {
    el.textContent = "";
    if (/instagram/i.test(`${label} ${href}`)) {
      el.appendChild(createInstagramIcon());
    }
    const span = document.createElement("span");
    span.textContent = label;
    el.appendChild(span);
  }

  function renderSiteInfo() {
    document.title = `${site.brandName} | Portofolio Fotografi`;

    heroTitleEl.textContent = site.heroTitle;
    heroSubtitleEl.textContent = site.heroSubtitle;

    if (overlayNameEl) overlayNameEl.textContent = site.brandName;
    if (overlayBioEl && site.bioParagraphs?.length) {
      overlayBioEl.textContent = site.bioParagraphs[0];
    }
    if (overlayLocationEl) overlayLocationEl.textContent = site.location || "Belum diisi";
    if (overlayGearEl) overlayGearEl.textContent = site.gear || "Belum diisi";

    const primarySocial = (site.socials || []).find((s) => isSafeHref(s.href));
    if (primarySocial) {
      if (heroSocialCtaEl) {
        heroSocialCtaEl.href = primarySocial.href;
        setSocialLinkContent(heroSocialCtaEl, primarySocial.label, primarySocial.href);
      }
      if (overlaySocialLinkEl) {
        overlaySocialLinkEl.href = primarySocial.href;
        setSocialLinkContent(overlaySocialLinkEl, primarySocial.label, primarySocial.href);
      }
    }

    aboutHeadingEl.textContent = site.aboutHeading;
    aboutLocationEl.textContent = site.location || "Belum diisi";
    aboutFocusEl.textContent = site.focus || "Belum diisi";
    aboutGearEl.textContent = site.gear || "Belum diisi";
    footerCopyEl.textContent = site.copyright;

    aboutBioEl.innerHTML = "";
    (site.bioParagraphs || []).forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      aboutBioEl.appendChild(p);
    });

    if (site.portraitSrc) {
      portraitImgEl.src = site.portraitSrc;
      portraitImgEl.alt = site.portraitAlt || site.brandName;
      if (site.portraitWidth && site.portraitHeight) {
        portraitImgEl.width = site.portraitWidth;
        portraitImgEl.height = site.portraitHeight;
      }
      portraitImgEl.onerror = () => {
        portraitFrameEl.innerHTML =
          '<div class="portrait-placeholder">Foto profil tidak dapat dimuat. Periksa file di assets/photos/.</div>';
      };
    }

    socialLinksEl.innerHTML = "";
    (site.socials || []).forEach((item) => {
      if (!isSafeHref(item.href)) return;
      const a = document.createElement("a");
      a.className = "social-link";
      a.href = item.href;
      setSocialLinkContent(a, item.label, item.href);
      if (/^https?:/i.test(item.href)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      socialLinksEl.appendChild(a);
    });
  }

  function createMarqueeButton(photo, isDuplicate = false) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "marquee-item";
    btn.setAttribute("data-photo-id", photo.id);
    if (isDuplicate) {
      btn.setAttribute("aria-hidden", "true");
      btn.tabIndex = -1;
    } else {
      btn.setAttribute("aria-label", `Buka foto ${photo.title}`);
    }

    const img = document.createElement("img");
    img.src = getThumbSrc(photo);
    img.onerror = () => {
      if (img.src !== photo.src) img.src = photo.src;
    };
    img.alt = isDuplicate ? "" : photo.title;
    img.decoding = "async";
    if (photo.width && photo.height) {
      img.width = photo.width;
      img.height = photo.height;
    }
    btn.appendChild(img);
    return btn;
  }

  function renderMarquee() {
    if (!marqueeCol1El || !marqueeCol2El || photos.length < 2) return;
    const col1Items = photos.filter((_, idx) => idx % 2 === 0).slice(0, 5);
    const col2Items = photos.filter((_, idx) => idx % 2 === 1).slice(0, 5);

    marqueeCol1El.innerHTML = "";
    marqueeCol2El.innerHTML = "";

    col1Items.forEach((p, idx) => {
      const btn = createMarqueeButton(p, false);
      if (idx === 0) {
        const img = btn.querySelector("img");
        if (img) img.setAttribute("fetchpriority", "high");
      }
      marqueeCol1El.appendChild(btn);
    });
    col1Items.forEach((p) => marqueeCol1El.appendChild(createMarqueeButton(p, true)));

    col2Items.forEach((p) => marqueeCol2El.appendChild(createMarqueeButton(p, false)));
    col2Items.forEach((p) => marqueeCol2El.appendChild(createMarqueeButton(p, true)));

    [marqueeCol1El, marqueeCol2El].forEach((col) => {
      col.addEventListener("click", (event) => {
        const trigger = event.target.closest(".marquee-item");
        if (!trigger) return;
        const photoId = trigger.getAttribute("data-photo-id");
        activeCategory = "Semua";
        renderFilters();
        renderGallery();
        const idx = filteredPhotos.findIndex((p) => p.id === photoId);
        openLightbox(idx >= 0 ? idx : 0, trigger);
      });
    });
  }

  function getCategories() {
    const counts = new Map();
    photos.forEach((p) => {
      const cat = p.category || "Lainnya";
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    return [
      { name: "Semua", count: photos.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count }))
    ];
  }

  function closeAllGalleryDropdowns(exceptDropdown = null) {
    document.querySelectorAll("[data-gallery-dropdown]").forEach((dropdown) => {
      if (dropdown === exceptDropdown) return;
      const trigger = dropdown.querySelector(".gallery-dropdown-trigger");
      const menu = dropdown.querySelector(".gallery-dropdown-menu");
      dropdown.classList.remove("is-open");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
      if (menu) menu.hidden = true;
    });
  }

  function initGalleryDropdowns() {
    const dropdowns = Array.from(document.querySelectorAll("[data-gallery-dropdown]"));
    if (dropdowns.length === 0) return;

    dropdowns.forEach((dropdown) => {
      const trigger = dropdown.querySelector(".gallery-dropdown-trigger");
      const menu = dropdown.querySelector(".gallery-dropdown-menu");
      if (!trigger || !menu) return;

      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        const willOpen = menu.hidden;
        closeAllGalleryDropdowns(dropdown);
        dropdown.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
        menu.hidden = !willOpen;
        playUiClick();
      });
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-gallery-dropdown]")) {
        closeAllGalleryDropdowns();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAllGalleryDropdowns();
      }
    });
  }

  function renderFilters() {
    const categories = getCategories();
    filterBarEl.innerHTML = "";

    const activeEntry = categories.find((item) => item.name === activeCategory) || categories[0];
    if (categoryDropdownLabelEl && activeEntry) {
      categoryDropdownLabelEl.textContent = `${activeEntry.name} (${activeEntry.count})`;
    }

    categories.forEach(({ name, count }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive = name === activeCategory;
      btn.className = `filter-btn${isActive ? " is-active" : ""}`;
      btn.setAttribute("aria-pressed", String(isActive));
      btn.textContent = `${name} (${count})`;
      btn.addEventListener("click", () => {
        activeCategory = name;
        renderFilters();
        renderGallery();
        closeAllGalleryDropdowns();
      });
      filterBarEl.appendChild(btn);
    });
  }

  function attachImageLifecycle(frame, img, photo) {
    frame.classList.add("is-loading");

    const markLoaded = () => {
      frame.classList.remove("is-loading");
    };

    const showError = () => {
      frame.classList.remove("is-loading");
      frame.innerHTML = "";
      const errBox = document.createElement("div");
      errBox.className = "photo-error-box";

      const msg = document.createElement("p");
      msg.textContent = `Foto "${photo.title}" gagal dimuat.`;

      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "photo-error-retry";
      retryBtn.textContent = "Muat ulang foto";
      retryBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        frame.innerHTML = "";
        frame.appendChild(img);
        frame.classList.add("is-loading");
        img.src = `${photo.src}?t=${Date.now()}`;
      });

      errBox.appendChild(msg);
      errBox.appendChild(retryBtn);
      frame.appendChild(errBox);
    };

    img.addEventListener("load", markLoaded, { once: true });
    img.addEventListener("error", showError);
    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    }
  }

  function matchesCameraFilter(photo) {
    if (activeCamera === "Semua") return true;
    const cam = (photo.exif && photo.exif.camera) || "";
    if (activeCamera === "Sony A6400") return /sony|ilce-6400/i.test(cam);
    if (activeCamera === "Xiaomi 14T") return /xiaomi/i.test(cam);
    return true;
  }

  function renderGallery() {
    filteredPhotos = photos.filter((p) => {
      const catOk = activeCategory === "Semua" || (p.category || "Lainnya") === activeCategory;
      return catOk && matchesCameraFilter(p);
    });

    photoCountEl.textContent = `${filteredPhotos.length} karya ditampilkan`;
    galleryGridEl.innerHTML = "";
    galleryGridEl.classList.toggle("is-spiral", galleryViewMode === "spiral");
    galleryGridEl.classList.toggle("is-museum", galleryViewMode === "museum");

    if (filteredPhotos.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "Belum ada foto dalam kategori ini. Pilih kategori lain untuk melihat karya.";
      galleryGridEl.appendChild(empty);
      return;
    }

    if (galleryViewMode === "spiral") {
      renderSpiralGallery();
      return;
    }

    if (galleryViewMode === "museum") {
      renderMuseumGallery();
      return;
    }

    filteredPhotos.forEach((photo, index) => {
      const article = document.createElement("article");
      article.className = "photo-card";
      article.setAttribute("data-reveal", "");

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "photo-trigger";
      trigger.setAttribute("aria-label", `Buka foto ${photo.title}`);
      trigger.addEventListener("click", () => openLightbox(index, trigger));
      if (!prefersReducedMotion.matches && window.matchMedia("(pointer: fine)").matches) {
        trigger.addEventListener("pointermove", (e) => {
          const rect = trigger.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          trigger.style.setProperty("--tilt-x", `${(-ny * 4).toFixed(2)}deg`);
          trigger.style.setProperty("--tilt-y", `${(nx * 4).toFixed(2)}deg`);
        });
        trigger.addEventListener("pointerleave", () => {
          trigger.style.removeProperty("--tilt-x");
          trigger.style.removeProperty("--tilt-y");
        });
      }

      const frame = document.createElement("div");
      frame.className = "photo-frame";
      if (photo.width && photo.height) {
        frame.style.aspectRatio = `${photo.width} / ${photo.height}`;
      }

      const img = document.createElement("img");
      img.src = getThumbSrc(photo);
      img.alt = photo.title;
      img.decoding = "async";
      img.loading = index === 0 ? "eager" : "lazy";
      if (photo.width && photo.height) {
        img.width = photo.width;
        img.height = photo.height;
      }

      frame.appendChild(img);
      attachImageLifecycle(frame, img, photo);

      const caption = document.createElement("div");
      caption.className = "photo-caption";

      const textGroup = document.createElement("div");
      const title = document.createElement("h3");
      title.className = "photo-title";
      title.textContent = photo.title;

      const meta = document.createElement("p");
      meta.className = "photo-meta";
      meta.textContent = [photo.location, photo.date].filter(Boolean).join(" · ");

      textGroup.appendChild(title);
      textGroup.appendChild(meta);
      caption.appendChild(textGroup);

      trigger.appendChild(frame);
      trigger.appendChild(caption);
      article.appendChild(trigger);

      const likeBtn = document.createElement("button");
      likeBtn.type = "button";
      const isLiked = likedPhotoIds.has(photo.id);
      const likeCount = photoLikeCounts.get(photo.id) || 0;
      likeBtn.className = `photo-like-btn${isLiked ? " is-liked" : ""}`;
      likeBtn.setAttribute("data-like-photo-id", photo.id);
      likeBtn.setAttribute("aria-pressed", String(isLiked));
      likeBtn.setAttribute("aria-label", `Beri apresiasi untuk ${photo.title}`);
      likeBtn.innerHTML = `<svg class="like-heart-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg><span data-like-count>${likeCount}</span>`;
      likeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePhotoLike(photo.id);
      });
      article.appendChild(likeBtn);

      galleryGridEl.appendChild(article);
    });

    observeRevealElements();
  }

  function renderSpiralGallery() {
    const stage = document.createElement("div");
    stage.className = "spiral-stage";

    const viewport = document.createElement("div");
    viewport.className = "spiral-viewport";

    const ring = document.createElement("div");
    ring.className = "spiral-ring";

    const count = filteredPhotos.length;
    const stepDeg = 360 / Math.max(count, 1);
    const radius = Math.max(340, Math.round((count * 255) / (2 * Math.PI)));

    filteredPhotos.forEach((photo, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "spiral-card";
      card.setAttribute("aria-label", `Buka foto ${photo.title}`);
      const angle = index * stepDeg;
      card.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;

      const img = document.createElement("img");
      img.src = getThumbSrc(photo);
      img.alt = photo.title;
      img.decoding = "async";
      img.loading = "lazy";

      const meta = document.createElement("div");
      meta.className = "spiral-card-meta";
      const title = document.createElement("span");
      title.className = "spiral-card-title";
      title.textContent = photo.title;
      const cat = document.createElement("span");
      cat.className = "spiral-card-cat";
      cat.textContent = photo.category || "";
      meta.appendChild(title);
      meta.appendChild(cat);

      card.appendChild(img);
      card.appendChild(meta);

      card.addEventListener("click", (e) => {
        if (didDrag) {
          e.stopPropagation();
          return;
        }
        openLightbox(index, card);
      });

      ring.appendChild(card);
    });

    const applyRingTransform = () => {
      ring.style.transform = `translateZ(${-radius}px) rotateY(${spiralAngle}deg)`;
    };
    applyRingTransform();

    let dragging = false;
    let didDrag = false;
    let startX = 0;
    let startAngle = 0;
    let lastX = 0;
    let lastMoveTime = 0;
    let velocity = 0;
    let inertiaRafId = 0;
    let dragRafId = 0;

    const stopInertia = () => {
      if (inertiaRafId) {
        window.cancelAnimationFrame(inertiaRafId);
        inertiaRafId = 0;
      }
    };

    const startInertia = () => {
      stopInertia();
      if (prefersReducedMotion.matches || Math.abs(velocity) < 0.15) return;
      ring.classList.add("is-dragging");
      const stepInertia = () => {
        spiralAngle += velocity;
        velocity *= 0.92;
        applyRingTransform();
        if (Math.abs(velocity) >= 0.12) {
          inertiaRafId = window.requestAnimationFrame(stepInertia);
        } else {
          inertiaRafId = 0;
          ring.classList.remove("is-dragging");
        }
      };
      inertiaRafId = window.requestAnimationFrame(stepInertia);
    };

    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      stopInertia();
      dragging = true;
      didDrag = false;
      startX = e.clientX;
      lastX = e.clientX;
      lastMoveTime = performance.now();
      velocity = 0;
      startAngle = spiralAngle;
    });

    viewport.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const now = performance.now();
      const dt = Math.max(8, now - lastMoveTime);
      const stepDx = e.clientX - lastX;
      lastX = e.clientX;
      lastMoveTime = now;

      if (!didDrag && Math.abs(dx) > 6) {
        didDrag = true;
        ring.classList.add("is-dragging");
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch (_) {
          // Abaikan jika pointer sudah tidak aktif
        }
      }
      if (didDrag) {
        const instantVel = (stepDx * 0.42) * (16 / dt);
        velocity = velocity * 0.55 + instantVel * 0.45;
        spiralAngle = startAngle + dx * 0.42;
        if (!dragRafId) {
          dragRafId = window.requestAnimationFrame(() => {
            dragRafId = 0;
            applyRingTransform();
          });
        }
      }
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (dragRafId) {
        window.cancelAnimationFrame(dragRafId);
        dragRafId = 0;
        applyRingTransform();
      }
      if (didDrag && Math.abs(velocity) >= 0.25) {
        startInertia();
      } else {
        ring.classList.remove("is-dragging");
      }
      window.setTimeout(() => {
        didDrag = false;
      }, 40);
    };
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);

    viewport.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
          e.preventDefault();
          const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          spiralAngle -= delta * 0.18;
          applyRingTransform();
        }
      },
      { passive: false }
    );

    const controls = document.createElement("div");
    controls.className = "spiral-controls";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "spiral-nav-btn";
    prevBtn.textContent = "‹ Putar Kiri";
    prevBtn.addEventListener("click", () => {
      spiralAngle += stepDeg;
      applyRingTransform();
    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "spiral-nav-btn";
    nextBtn.textContent = "Putar Kanan ›";
    nextBtn.addEventListener("click", () => {
      spiralAngle -= stepDeg;
      applyRingTransform();
    });

    controls.appendChild(prevBtn);
    controls.appendChild(nextBtn);

    const hint = document.createElement("p");
    hint.className = "spiral-hint";
    hint.textContent = "Geser / seret foto untuk memutar spiral 3D · Klik foto untuk pratinjau penuh";

    viewport.appendChild(ring);
    stage.appendChild(viewport);
    stage.appendChild(controls);
    stage.appendChild(hint);
    galleryGridEl.appendChild(stage);
  }

  function renderMuseumGallery() {
    const stage = document.createElement("div");
    stage.className = "museum-stage";

    const viewport = document.createElement("div");
    viewport.className = "museum-viewport";

    const arch = document.createElement("div");
    arch.className = "museum-architecture";
    const floor = document.createElement("div");
    floor.className = "museum-floor-plane";
    arch.appendChild(floor);
    viewport.appendChild(arch);

    const hudPill = document.createElement("div");
    hudPill.className = "museum-hud-pill";
    viewport.appendChild(hudPill);

    const world = document.createElement("div");
    world.className = "museum-world";
    viewport.appendChild(world);

    const count = filteredPhotos.length;
    let camPos = 0;
    let targetPos = 0;
    let animRafId = 0;
    let dragging = false;
    let didDrag = false;
    let startY = 0;
    let startPos = 0;
    let lastY = 0;
    let lastTime = 0;
    let velocity = 0;

    const cards = filteredPhotos.map((photo, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "museum-artwork";
      card.setAttribute("aria-label", `Buka foto ${photo.title}`);

      const img = document.createElement("img");
      img.src = getThumbSrc(photo);
      img.alt = photo.title;
      img.decoding = "async";
      img.loading = index < 5 ? "eager" : "lazy";

      const plaque = document.createElement("div");
      plaque.className = "museum-plaque";
      const title = document.createElement("span");
      title.className = "museum-plaque-title";
      title.textContent = photo.title;
      const meta = document.createElement("span");
      meta.className = "museum-plaque-meta";
      meta.textContent = photo.category || String(index + 1).padStart(2, "0");
      plaque.appendChild(title);
      plaque.appendChild(meta);

      card.appendChild(img);
      card.appendChild(plaque);

      card.addEventListener("click", (e) => {
        if (didDrag) {
          e.stopPropagation();
          return;
        }
        // Jika karya masih jauh di lorong, berjalan mendekat dulu; jika sudah di depan, buka Lightbox
        if (Math.abs(index - targetPos) > 0.45) {
          targetPos = index;
          velocity = 0;
          scheduleTick();
          playUiClick();
          return;
        }
        openLightbox(index, card);
      });

      world.appendChild(card);
      return card;
    });

    const counterEl = document.createElement("span");
    counterEl.className = "tunnel-counter";

    const updateMuseum = () => {
      const isMobile = window.innerWidth <= 768;
      const wallOffset = isMobile ? 118 : 240;
      const activeIdx = Math.max(0, Math.min(count - 1, Math.round(camPos)));
      const activePhoto = filteredPhotos[activeIdx];
      counterEl.textContent = `${activeIdx + 1} / ${count}`;
      if (activePhoto) {
        hudPill.textContent = `Ruang Pameran · ${activePhoto.title}`;
      }

      cards.forEach((card, index) => {
        const rel = index - camPos;
        if (rel < -1.1 || rel > 4.4) {
          card.style.visibility = "hidden";
          card.style.opacity = "0";
          card.style.pointerEvents = "none";
          return;
        }

        // Karya dipasang bergantian di dinding kiri & kanan lorong, lalu meluncur ke tengah saat didekati
        const side = index % 2 === 0 ? -1 : 1;
        const distAbs = Math.abs(rel);
        const lateralFactor = Math.min(1, distAbs * 0.92);
        const x = side * wallOffset * lateralFactor;
        const z = -rel * 330;
        const rotY = -side * 24 * lateralFactor;
        const scale = rel < 0 ? 1 + Math.abs(rel) * 0.14 : Math.max(0.55, 1 - rel * 0.11);
        const opacity = rel < 0 ? Math.max(0, 1 + rel * 1.25) : Math.max(0, 1 - rel * 0.22);

        card.classList.toggle("is-focused", distAbs < 0.45);
        card.style.visibility = "visible";
        card.style.opacity = opacity.toFixed(3);
        card.style.pointerEvents = rel > -0.45 && rel < 2.8 ? "auto" : "none";
        card.style.zIndex = String(Math.round((5 - rel) * 10));
        card.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), -50%, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      });
    };

    const scheduleTick = () => {
      if (animRafId) return;
      const tick = () => {
        if (!dragging) {
          if (Math.abs(velocity) > 0.004) {
            targetPos = Math.max(0, Math.min(count - 1, targetPos + velocity));
            velocity *= 0.9;
          } else {
            velocity = 0;
          }
        }
        const diff = targetPos - camPos;
        camPos += diff * 0.16;
        updateMuseum();
        if (dragging || Math.abs(diff) > 0.003 || Math.abs(velocity) > 0.004) {
          animRafId = window.requestAnimationFrame(tick);
        } else {
          camPos = targetPos;
          updateMuseum();
          animRafId = 0;
        }
      };
      animRafId = window.requestAnimationFrame(tick);
    };

    updateMuseum();

    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      didDrag = false;
      startY = e.clientY;
      lastY = e.clientY;
      lastTime = performance.now();
      startPos = targetPos;
      velocity = 0;
    });

    viewport.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dy = e.clientY - startY;
      const now = performance.now();
      const dt = Math.max(8, now - lastTime);
      const stepDy = e.clientY - lastY;
      lastY = e.clientY;
      lastTime = now;

      if (!didDrag && Math.abs(dy) > 6) {
        didDrag = true;
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch (_) {
          // Abaikan
        }
      }
      if (didDrag) {
        const deltaPos = -dy / 140;
        targetPos = Math.max(0, Math.min(count - 1, startPos + deltaPos));
        const instVel = (-stepDy / 140) * (16 / dt);
        velocity = velocity * 0.55 + instVel * 0.45;
        scheduleTick();
      }
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      scheduleTick();
      window.setTimeout(() => {
        didDrag = false;
      }, 40);
    };
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);

    viewport.addEventListener(
      "wheel",
      (e) => {
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (Math.abs(delta) < 2) return;
        e.preventDefault();
        targetPos = Math.max(0, Math.min(count - 1, targetPos + delta * 0.0028));
        scheduleTick();
      },
      { passive: false }
    );

    const controls = document.createElement("div");
    controls.className = "spiral-controls";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "spiral-nav-btn";
    prevBtn.textContent = "‹ Mundur";
    prevBtn.addEventListener("click", () => {
      targetPos = Math.max(0, Math.round(targetPos) - 1);
      velocity = 0;
      scheduleTick();
      playUiClick();
    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "spiral-nav-btn";
    nextBtn.textContent = "Maju ›";
    nextBtn.addEventListener("click", () => {
      targetPos = Math.min(count - 1, Math.round(targetPos) + 1);
      velocity = 0;
      scheduleTick();
      playUiClick();
    });

    const hint = document.createElement("p");
    hint.className = "spiral-hint";
    hint.textContent = "Geser atau klik karya di dinding untuk berjalan mendekat & melihat penuh";

    controls.appendChild(prevBtn);
    controls.appendChild(counterEl);
    controls.appendChild(nextBtn);

    stage.appendChild(viewport);
    stage.appendChild(controls);
    stage.appendChild(hint);
    galleryGridEl.appendChild(stage);
  }

  function renderExif(exif = {}) {
    const fields = [
      ["Kamera", exif.camera],
      ["Lensa", exif.lens],
      ["Focal Length", exif.focalLength],
      ["Bukaan", exif.aperture],
      ["Shutter Speed", exif.shutter],
      ["ISO", exif.iso]
    ].filter(([, value]) => Boolean(value));

    const exifSection = lbExifGridEl.closest(".lb-exif-section");
    if (exifSection) {
      exifSection.hidden = fields.length === 0;
    }

    lbExifGridEl.innerHTML = "";
    fields.forEach(([label, value]) => {
      const item = document.createElement("div");
      item.className = "lb-exif-item";

      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;

      item.appendChild(dt);
      item.appendChild(dd);
      lbExifGridEl.appendChild(item);
    });
  }

  const lbLoupeEl = document.getElementById("lb-loupe");
  const lbLikeBtn = document.getElementById("lb-like-btn");
  const lbLikeCountEl = document.getElementById("lb-like-count");
  const lbFilmstripEl = document.getElementById("lb-filmstrip");
  const lbPaletteSwatchesEl = document.getElementById("lb-palette-swatches");
  const lbInfoToggleBtn = document.getElementById("lb-info-toggle");
  const lbInfoLabelEl = document.getElementById("lb-info-label");
  const lbZoomLabelEl = document.getElementById("lb-zoom-label");
  const lbCopyLabelEl = document.getElementById("lb-copy-label");
  const finePointerQuery = window.matchMedia("(pointer: fine)");

  const LIKES_STORAGE_KEY = "portfolio-photo-likes";
  const photoLikeCounts = new Map();
  let likedPhotoIds = new Set();

  try {
    const rawLikes = localStorage.getItem(LIKES_STORAGE_KEY);
    if (rawLikes) {
      const parsedLikes = JSON.parse(rawLikes);
      if (Array.isArray(parsedLikes)) likedPhotoIds = new Set(parsedLikes);
    }
  } catch (_) {
    likedPhotoIds = new Set();
  }

  function saveLikedPhotoIds() {
    try {
      localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(Array.from(likedPhotoIds)));
    } catch (_) {
      // Abaikan
    }
  }

  function getSupabaseConfig() {
    const pbCfg = window.PORTFOLIO_DATA?.photobooth || {};
    const rawUrl = String(pbCfg.supabaseUrl || "").trim();
    let url = rawUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
    try {
      if (url) url = new URL(url).origin;
    } catch (_) {
      // Gunakan nilai apa adanya
    }
    const anonKey = String(pbCfg.supabaseAnonKey || "").trim();
    const bucketName = String(pbCfg.bucketName || "photobooth").trim() || "photobooth";
    return {
      url,
      anonKey,
      bucketName,
      enabled: Boolean(url && anonKey)
    };
  }

  function buildSupabaseHeaders(anonKey, extra = {}) {
    const headers = { apikey: anonKey, ...extra };
    if (!anonKey.startsWith("sb_publishable_")) {
      headers.Authorization = `Bearer ${anonKey}`;
    }
    return headers;
  }

  function syncLikeButtons(photoId) {
    const count = photoLikeCounts.get(photoId) || 0;
    const isLiked = likedPhotoIds.has(photoId);

    document.querySelectorAll(`[data-like-photo-id="${CSS.escape(photoId)}"]`).forEach((btn) => {
      btn.classList.toggle("is-liked", isLiked);
      btn.setAttribute("aria-pressed", String(isLiked));
      const countSpan = btn.querySelector("[data-like-count]");
      if (countSpan) countSpan.textContent = String(count);
    });

    const currentPhoto = filteredPhotos[currentIndex];
    if (lbLikeBtn && currentPhoto && currentPhoto.id === photoId) {
      lbLikeBtn.classList.toggle("is-liked", isLiked);
      lbLikeBtn.setAttribute("aria-pressed", String(isLiked));
      if (lbLikeCountEl) lbLikeCountEl.textContent = String(count);
    }
  }

  async function fetchPhotoLikes() {
    const cfg = getSupabaseConfig();
    if (!cfg.enabled) return;
    try {
      const res = await fetch(`${cfg.url}/rest/v1/photo_likes?select=photo_id,likes_count`, {
        headers: buildSupabaseHeaders(cfg.anonKey)
      });
      if (!res.ok) return;
      const rows = await res.json();
      if (!Array.isArray(rows)) return;
      rows.forEach((row) => {
        if (row && row.photo_id) {
          photoLikeCounts.set(row.photo_id, Number(row.likes_count) || 0);
          syncLikeButtons(row.photo_id);
        }
      });
    } catch (_) {
      // Abaikan jika tabel belum dibuat di Supabase
    }
  }

  async function togglePhotoLike(photoId) {
    if (!photoId) return;
    const wasLiked = likedPhotoIds.has(photoId);
    const delta = wasLiked ? -1 : 1;
    const prevCount = photoLikeCounts.get(photoId) || 0;
    const optimistic = Math.max(0, prevCount + delta);

    if (wasLiked) likedPhotoIds.delete(photoId);
    else likedPhotoIds.add(photoId);
    photoLikeCounts.set(photoId, optimistic);
    saveLikedPhotoIds();
    syncLikeButtons(photoId);
    playUiClick();

    const cfg = getSupabaseConfig();
    if (!cfg.enabled) return;
    try {
      const res = await fetch(`${cfg.url}/rest/v1/rpc/toggle_photo_like`, {
        method: "POST",
        headers: buildSupabaseHeaders(cfg.anonKey, { "Content-Type": "application/json" }),
        body: JSON.stringify({ p_photo_id: photoId, p_delta: delta })
      });
      if (!res.ok) return;
      const serverCount = await res.json();
      if (typeof serverCount === "number") {
        photoLikeCounts.set(photoId, Math.max(0, serverCount));
        syncLikeButtons(photoId);
      }
    } catch (_) {
      // Pertahankan state lokal jika offline
    }
  }

  function setLightboxZoom(zoomed) {
    isLightboxZoomed = Boolean(zoomed);
    const useLoupe = isLightboxZoomed && finePointerQuery.matches && Boolean(lbLoupeEl);
    if (lbFigureEl) {
      lbFigureEl.classList.toggle("is-zoomed", isLightboxZoomed);
      lbFigureEl.classList.toggle("is-loupe", useLoupe);
    }
    if (lbLoupeEl && !useLoupe) {
      lbLoupeEl.classList.remove("is-active");
    }
    if (lbImageEl && !isLightboxZoomed) {
      lbImageEl.style.transformOrigin = "center center";
    }
    if (lbZoomToggleBtn) {
      lbZoomToggleBtn.setAttribute("aria-pressed", String(isLightboxZoomed));
      if (lbZoomLabelEl) lbZoomLabelEl.textContent = isLightboxZoomed ? "Reset Zoom" : "Zoom";
    }
  }

  function renderCameraHud(exif = {}) {
    if (!lbCameraHudEl) return;
    const chips = [
      ["CAM", exif.camera],
      ["LENS", !exif.camera ? exif.lens : null],
      ["FL", exif.focalLength],
      ["F", exif.aperture],
      ["SS", exif.shutter],
      ["ISO", exif.iso]
    ].filter(([, val]) => Boolean(val));

    lbCameraHudEl.innerHTML = "";
    chips.forEach(([key, val]) => {
      const span = document.createElement("span");
      span.className = "lb-hud-chip";
      const strong = document.createElement("strong");
      strong.textContent = key;
      span.appendChild(strong);
      span.appendChild(document.createTextNode(` ${val}`));
      lbCameraHudEl.appendChild(span);
    });
  }

  function renderLightboxFilmstrip() {
    if (!lbFilmstripEl) return;
    lbFilmstripEl.innerHTML = "";
    filteredPhotos.forEach((photo, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `lb-thumb-btn${idx === currentIndex ? " is-active" : ""}`;
      btn.setAttribute("aria-label", `Lihat ${photo.title}`);
      const thumbImg = document.createElement("img");
      thumbImg.src = getThumbSrc(photo);
      thumbImg.alt = "";
      thumbImg.decoding = "async";
      btn.appendChild(thumbImg);
      btn.addEventListener("click", () => {
        if (idx === currentIndex) return;
        currentIndex = idx;
        updateLightboxContent();
        playUiClick();
      });
      lbFilmstripEl.appendChild(btn);
    });
  }

  function syncFilmstripActive() {
    if (!lbFilmstripEl) return;
    const buttons = Array.from(lbFilmstripEl.querySelectorAll(".lb-thumb-btn"));
    buttons.forEach((btn, idx) => {
      const active = idx === currentIndex;
      btn.classList.toggle("is-active", active);
      if (active) {
        btn.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      }
    });
  }

  function renderPaletteSwatches(data) {
    if (!lbPaletteSwatchesEl) return;
    lbPaletteSwatchesEl.innerHTML = "";
    // Ambil 5 titik representatif dari grid 8x8 (atas-kiri, atas-kanan, tengah, bawah-kiri, bawah-kanan)
    const sampleCoords = [
      [1, 1],
      [6, 1],
      [4, 4],
      [1, 6],
      [6, 6]
    ];
    const seen = new Set();
    sampleCoords.forEach(([x, y]) => {
      const offset = (y * 8 + x) * 4;
      const hex = `#${[data[offset], data[offset + 1], data[offset + 2]]
        .map((v) => v.toString(16).padStart(2, "0"))
        .join("")}`;
      if (seen.has(hex)) return;
      seen.add(hex);

      const chip = document.createElement("span");
      chip.className = "lb-swatch";
      const dot = document.createElement("span");
      dot.className = "lb-swatch-dot";
      dot.style.backgroundColor = hex;
      const label = document.createElement("span");
      label.textContent = hex.toUpperCase();
      chip.appendChild(dot);
      chip.appendChild(label);
      lbPaletteSwatchesEl.appendChild(chip);
    });
  }

  function updateLightboxAmbient(photo) {
    if (!lightboxEl || !photo) return;
    const img = new Image();
    img.src = getThumbSrc(photo);
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = 8;
        c.height = 8;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 8, 8);
        const data = ctx.getImageData(0, 0, 8, 8).data;
        renderPaletteSwatches(data);
        let r = 0;
        let g = 0;
        let b = 0;
        let n = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          n++;
        }
        if (n > 0) {
          r = Math.min(255, Math.round((r / n) * 1.25));
          g = Math.min(255, Math.round((g / n) * 1.25));
          b = Math.min(255, Math.round((b / n) * 1.25));
          lightboxEl.style.setProperty("--lb-ambient", `rgba(${r}, ${g}, ${b}, 0.26)`);
        }
      } catch (_) {
        // Abaikan jika canvas dibatasi
      }
    };
  }

  function stopSlideshow() {
    if (slideshowTimer) {
      window.clearTimeout(slideshowTimer);
      slideshowTimer = null;
    }
    if (lbSlideshowFillEl) {
      lbSlideshowFillEl.classList.remove("is-running");
    }
    if (lbSlideshowToggleBtn) {
      lbSlideshowToggleBtn.setAttribute("aria-pressed", "false");
      lbSlideshowToggleBtn.textContent = "Slideshow";
    }
  }

  function scheduleSlideshowTick() {
    if (slideshowTimer) window.clearTimeout(slideshowTimer);
    if (lbSlideshowFillEl) {
      lbSlideshowFillEl.classList.remove("is-running");
      void lbSlideshowFillEl.offsetWidth;
      lbSlideshowFillEl.classList.add("is-running");
    }
    slideshowTimer = window.setTimeout(() => {
      if (!lightboxEl.hidden) {
        stepLightbox(1);
      } else {
        stopSlideshow();
      }
    }, 4500);
  }

  function startSlideshow() {
    if (filteredPhotos.length < 2) return;
    if (lbSlideshowToggleBtn) {
      lbSlideshowToggleBtn.setAttribute("aria-pressed", "true");
      lbSlideshowToggleBtn.textContent = "Jeda Slide";
    }
    scheduleSlideshowTick();
  }

  function updateLightboxContent() {
    const photo = filteredPhotos[currentIndex];
    if (!photo) return;

    setLightboxZoom(false);
    lbCounterEl.textContent = `${currentIndex + 1} / ${filteredPhotos.length}`;
    lbImageEl.src = photo.src;
    lbImageEl.alt = photo.title;
    if (photo.width && photo.height) {
      lbImageEl.width = photo.width;
      lbImageEl.height = photo.height;
    }
    lbCategoryEl.textContent = photo.category || "Galeri";
    lbTitleEl.textContent = photo.title;
    lbLocationDateEl.textContent = [photo.location, photo.date].filter(Boolean).join(" · ");
    lbStoryEl.textContent = photo.story || "";
    renderExif(photo.exif);
    renderCameraHud(photo.exif);
    updateLightboxAmbient(photo);
    syncLikeButtons(photo.id);
    if (lbFilmstripEl && lbFilmstripEl.childElementCount !== filteredPhotos.length) {
      renderLightboxFilmstrip();
    } else {
      syncFilmstripActive();
    }

    if (lbSlideshowToggleBtn && lbSlideshowToggleBtn.getAttribute("aria-pressed") === "true") {
      scheduleSlideshowTick();
    }

    try {
      history.replaceState(null, "", `#foto-${photo.id}`);
    } catch (_) {
      // Abaikan jika file:// membatasi replaceState
    }
  }

  function openLightbox(index, triggerEl = null) {
    lastTriggerEl = triggerEl || document.activeElement;
    currentIndex = index;
    updateLightboxContent();
    lightboxEl.hidden = false;
    document.body.classList.add("modal-open");
    lbCloseBtn.focus();
  }

  function closeLightbox() {
    stopSlideshow();
    setLightboxZoom(false);
    lightboxEl.hidden = true;
    if (overlayMenuEl.hidden) {
      document.body.classList.remove("modal-open");
    }
    currentIndex = -1;
    try {
      if (window.location.hash.startsWith("#foto-")) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    } catch (_) {
      // Abaikan
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  }

  function stepLightbox(delta) {
    if (filteredPhotos.length === 0) return;
    currentIndex = (currentIndex + delta + filteredPhotos.length) % filteredPhotos.length;
    updateLightboxContent();
  }

  function trapFocus(container, event) {
    if (event.key !== "Tab") return;
    const focusables = Array.from(
      container.querySelectorAll("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])")
    ).filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openMenu() {
    lastMenuTriggerEl = document.activeElement;
    overlayMenuEl.hidden = false;
    menuToggleBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("modal-open");
    siteHeaderEl.classList.remove("is-hidden");
    menuCloseBtn.focus();
  }

  function closeMenu(restoreFocus = true) {
    overlayMenuEl.hidden = true;
    menuToggleBtn.setAttribute("aria-expanded", "false");
    if (lightboxEl.hidden) {
      document.body.classList.remove("modal-open");
    }
    if (restoreFocus && lastMenuTriggerEl && typeof lastMenuTriggerEl.focus === "function") {
      lastMenuTriggerEl.focus();
    }
    lastMenuTriggerEl = null;
  }

  if (menuToggleBtn && overlayMenuEl) {
    menuToggleBtn.addEventListener("click", () => {
      if (overlayMenuEl.hidden) openMenu();
      else closeMenu(true);
    });
    menuCloseBtn.addEventListener("click", () => closeMenu(true));
    overlayMenuEl.querySelectorAll("[data-close-menu]").forEach((el) => {
      el.addEventListener("click", () => closeMenu(true));
    });
    overlayMenuEl.querySelectorAll("[data-menu-link]").forEach((link) => {
      link.addEventListener("click", () => closeMenu(false));
    });
  }

  if (marqueeToggleBtn && marqueeStageEl) {
    marqueeToggleBtn.addEventListener("click", () => {
      const paused = marqueeStageEl.classList.toggle("is-paused");
      marqueeToggleBtn.setAttribute("aria-pressed", String(paused));
      marqueeToggleBtn.textContent = paused ? "Putar Gerak" : "Jeda Gerak";
    });
  }

  let hoveredNavItem = null;
  let navScrollLockUntil = 0;

  function positionNavIndicator(targetEl) {
    if (!navIndicatorEl || !targetEl) return;
    navIndicatorEl.style.width = `${targetEl.offsetWidth}px`;
    navIndicatorEl.style.transform = `translateX(${targetEl.offsetLeft}px)`;
    navIndicatorEl.classList.add("is-ready");
  }

  const navLinksContainerEl = document.getElementById("nav-pill-links");
  if (navLinksContainerEl && navItems.length) {
    navItems.forEach((item) => {
      item.addEventListener("pointerenter", () => {
        hoveredNavItem = item;
        positionNavIndicator(item);
      });
      item.addEventListener("click", () => {
        navScrollLockUntil = performance.now() + 750;
        const targetSection = item.dataset.navSection;
        if (targetSection) setActiveNav(targetSection);
      });
    });
    navLinksContainerEl.addEventListener("pointerleave", () => {
      hoveredNavItem = null;
      const activeEl = navItems.find((item) => item.classList.contains("is-active")) || navItems[0];
      positionNavIndicator(activeEl);
    });
  }

  function setActiveNav(sectionId) {
    if (!navItems.length) return;
    let activeEl = null;
    navItems.forEach((item) => {
      const isMatch = item.dataset.navSection === sectionId;
      item.classList.toggle("is-active", isMatch);
      if (isMatch) {
        item.setAttribute("aria-current", "location");
        activeEl = item;
      } else {
        item.removeAttribute("aria-current");
      }
    });
    if (activeEl && !hoveredNavItem) {
      positionNavIndicator(activeEl);
    }
  }

  function updateNavOnScroll() {
    if (siteHeaderEl) {
      siteHeaderEl.classList.toggle("is-scrolled", window.scrollY > 36);
    }

    if (!navItems.length || performance.now() < navScrollLockUntil) return;
    const sections = navItems
      .map((item) => document.getElementById(item.dataset.navSection))
      .filter(Boolean);
    if (!sections.length) return;

    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    if (nearBottom) {
      setActiveNav(sections[sections.length - 1].id);
      return;
    }

    const probeY = window.scrollY + Math.min(200, window.innerHeight * 0.3);
    let currentId = sections[0].id;
    for (const section of sections) {
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      if (sectionTop <= probeY) {
        currentId = section.id;
      }
    }
    setActiveNav(currentId);
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let revealObserver = null;

  function observeRevealElements() {
    const elements = document.querySelectorAll("[data-reveal]");
    if (!elements.length) return;

    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
            } else {
              entry.target.classList.remove("is-visible");
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
      );
    }

    elements.forEach((el) => revealObserver.observe(el));
  }

  function updateParallax() {
    if (prefersReducedMotion.matches) return;

    const scrollY = window.scrollY;
    const vh = window.innerHeight || 800;

    if (orbBlueEl) {
      const blueOffset = Math.min(140, scrollY * 0.09);
      orbBlueEl.style.transform = `translate3d(0, ${blueOffset.toFixed(1)}px, 0)`;
    }
    if (orbPurpleEl) {
      const purpleOffset = Math.max(-140, -scrollY * 0.08);
      orbPurpleEl.style.transform = `translate3d(0, ${purpleOffset.toFixed(1)}px, 0)`;
    }

    document.querySelectorAll("[data-parallax]").forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.05;
      const maxShift = parseFloat(el.dataset.parallaxMax) || 64;
      const rect = el.getBoundingClientRect();
      const centerOffset = rect.top + rect.height / 2 - vh / 2;
      const shift = Math.max(-maxShift, Math.min(maxShift, centerOffset * speed));
      if (el.dataset.parallaxScale === "true") {
        const proximity = Math.min(1, Math.abs(centerOffset) / Math.max(1, vh * 0.75));
        const scale = 1 - proximity * 0.12;
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      } else {
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      }
    });
  }

  function syncLightboxTheme(isLight) {
    if (!lightboxEl) return;
    const isDark = !isLight;
    lightboxEl.classList.toggle("is-darkroom", isDark);
    if (lbThemeToggleBtn) {
      lbThemeToggleBtn.setAttribute("aria-pressed", String(isDark));
      lbThemeToggleBtn.textContent = isDark ? "Mode Terang" : "Mode Gelap";
    }
  }

  function applyTheme(theme, persist = false) {
    const isLight = theme === "light";
    document.documentElement.setAttribute("data-theme", isLight ? "light" : "dark");
    syncLightboxTheme(isLight);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-pressed", String(isLight));
      themeToggleBtn.setAttribute(
        "aria-label",
        isLight ? "Ubah ke mode gelap" : "Ubah ke mode terang"
      );
    }
    if (persist) {
      try {
        localStorage.setItem("portfolio-theme", isLight ? "light" : "dark");
      } catch (_) {
        // Abaikan jika penyimpanan lokal dibatasi browser
      }
    }
  }

  let savedTheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  try {
    const stored = localStorage.getItem("portfolio-theme");
    if (stored === "light" || stored === "dark") savedTheme = stored;
  } catch (_) {
    // Gunakan tema bawaan sistem
  }
  applyTheme(savedTheme, false);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(current === "light" ? "dark" : "light", true);
    });
  }

  function updateScrollProgress() {
    if (!scrollProgressEl) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    scrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        updateNavOnScroll();
        updateParallax();
        updateScrollProgress();
        scrollTicking = false;
      });
    },
    { passive: true }
  );

  window.addEventListener("resize", () => {
    const currentActive = navPillLinksEl?.querySelector(".nav-pill-item.is-active");
    if (currentActive) positionNavIndicator(currentActive);
    updateParallax();
  });

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      setActiveNav(item.dataset.navSection);
    });
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateNavOnScroll);
  } else {
    updateNavOnScroll();
  }

  lbPrevBtn.addEventListener("click", () => stepLightbox(-1));
  lbNextBtn.addEventListener("click", () => stepLightbox(1));
  lbCloseBtn.addEventListener("click", closeLightbox);

  lightboxEl.querySelectorAll("[data-close-lightbox]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  lbThemeToggleBtn.addEventListener("click", () => {
    const isDark = lightboxEl.classList.toggle("is-darkroom");
    lbThemeToggleBtn.setAttribute("aria-pressed", String(isDark));
    lbThemeToggleBtn.textContent = isDark ? "Mode Terang" : "Mode Gelap";
  });

  document.addEventListener("keydown", (event) => {
    if (!overlayMenuEl.hidden) {
      if (event.key === "Escape") closeMenu(true);
      trapFocus(overlayMenuEl, event);
      return;
    }
    if (lightboxEl.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
    trapFocus(lightboxEl, event);
  });

  lightboxEl.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );

  lightboxEl.addEventListener(
    "touchend",
    (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 48) {
        stepLightbox(diff > 0 ? -1 : 1);
      }
    },
    { passive: true }
  );

  function initParticles() {
    const canvas = document.getElementById("particle-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let ripples = [];
    let rafId = null;
    let lastScroll = window.scrollY;
    let scrollVel = 0;
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };

    const darkPalette = [
      [226, 232, 240],
      [96, 165, 250],
      [56, 217, 245],
      [167, 139, 250]
    ];
    const lightPalette = [
      [180, 120, 60],
      [217, 155, 78],
      [140, 100, 70],
      [120, 113, 108]
    ];

    function buildParticles() {
      const count = Math.max(36, Math.min(86, Math.floor((width * height) / 18000)));
      particles = Array.from({ length: count }, () => {
        const depth = 0.35 + Math.random() * 0.65;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: (0.9 + Math.random() * 2.1) * (0.65 + depth * 0.55),
          depth,
          vx: (Math.random() - 0.5) * 0.28 * depth,
          vy: (-0.08 - Math.random() * 0.22) * depth,
          wx: 0,
          wy: 0,
          phase: Math.random() * Math.PI * 2,
          twinkle: 0.009 + Math.random() * 0.018,
          colorIdx: Math.floor(Math.random() * 4),
          alpha: (0.35 + Math.random() * 0.55) * (0.6 + depth * 0.4)
        };
      });
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
    }

    function drawFrame(animate) {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const palette = isLight ? lightPalette : darkPalette;
      const pointerRadius = 165;
      const pairConnectDist = 92;

      if (animate) {
        scrollVel *= 0.88;
        pointer.vx *= 0.84;
        pointer.vy *= 0.84;
      }

      // Draw & expand click shutter ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.radius += 5.5;
        rp.alpha *= 0.93;
        if (rp.alpha < 0.02 || rp.radius > rp.maxRadius) {
          ripples.splice(r, 1);
          continue;
        }
        const ringColor = isLight ? "154, 91, 50" : "56, 217, 245";
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ringColor}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      const nearPointer = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let bloom = 0;

        if (animate) {
          p.phase += p.twinkle;
          p.wx *= 0.92;
          p.wy *= 0.92;

          // Scroll velocity parallax per depth layer
          p.x += p.vx + p.wx;
          p.y += p.vy + p.wy - scrollVel * p.depth * 0.22;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < pointerRadius) {
              bloom = 1 - dist / pointerRadius;
              nearPointer.push(p);
              // Cursor wake sweep + gentle cushion repel
              p.wx += pointer.vx * 0.045 * bloom * p.depth;
              p.wy += pointer.vy * 0.045 * bloom * p.depth;
              if (dist > 0 && dist < 85) {
                const repel = (85 - dist) / 85;
                p.x += (dx / dist) * repel * 0.65;
                p.y += (dy / dist) * repel * 0.65;
              }
            }
          }

          if (p.y < -14) p.y = height + 14;
          else if (p.y > height + 14) p.y = -14;
          if (p.x < -14) p.x = width + 14;
          else if (p.x > width + 14) p.x = -14;
        }

        const twinkleAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.phase)) + bloom * 0.28;
        const clampedAlpha = Math.min(0.95, isLight ? twinkleAlpha * 0.72 : twinkleAlpha);
        const radius = p.r * (1 + bloom * 0.95);
        const rgb = palette[p.colorIdx];

        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${clampedAlpha.toFixed(3)})`;
        ctx.fill();

        if (bloom > 0.15) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 2.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(bloom * (isLight ? 0.1 : 0.14)).toFixed(3)})`;
          ctx.fill();
        }

        if (pointer.active && bloom > 0) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          const lineAlpha = bloom * (isLight ? 0.2 : 0.28);
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${lineAlpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      // Inter-particle constellation lines around pointer
      for (let i = 0; i < nearPointer.length; i++) {
        for (let j = i + 1; j < nearPointer.length; j++) {
          const a = nearPointer[i];
          const b = nearPointer[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < pairConnectDist) {
            const alpha = (1 - dist / pairConnectDist) * (isLight ? 0.18 : 0.24);
            const rgb = palette[a.colorIdx];
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      if (animate && !document.hidden) {
        rafId = window.requestAnimationFrame(() => drawFrame(true));
      } else {
        rafId = null;
      }
    }

    resize();
    if (prefersReducedMotion.matches) {
      drawFrame(false);
    } else {
      drawFrame(true);
    }

    window.addEventListener("resize", resize);
    window.addEventListener(
      "scroll",
      () => {
        const curY = window.scrollY;
        const delta = curY - lastScroll;
        lastScroll = curY;
        scrollVel = Math.max(-28, Math.min(28, scrollVel + delta * 0.22));
      },
      { passive: true }
    );
    window.addEventListener(
      "pointermove",
      (e) => {
        if (pointer.active) {
          pointer.vx = Math.max(-26, Math.min(26, e.clientX - pointer.x));
          pointer.vy = Math.max(-26, Math.min(26, e.clientY - pointer.y));
        }
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      },
      { passive: true }
    );
    window.addEventListener(
      "pointerdown",
      (e) => {
        if (prefersReducedMotion.matches) return;
        ripples.push({ x: e.clientX, y: e.clientY, radius: 8, maxRadius: 170, alpha: 0.45 });
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const dx = p.x - e.clientX;
          const dy = p.y - e.clientY;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 170) {
            const push = ((170 - dist) / 170) * 4.2 * p.depth;
            p.wx += (dx / dist) * push;
            p.wy += (dy / dist) * push;
          }
        }
      },
      { passive: true }
    );
    window.addEventListener("pointerleave", () => {
      pointer.active = false;
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !prefersReducedMotion.matches && !rafId) {
        drawFrame(true);
      }
    });
  }

  let sharedAudioCtx = null;

  function ensureAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  function playUiClick() {
    if (!soundEnabled) return;
    try {
      const ctx = ensureAudioContext();
      if (!ctx || ctx.state === "suspended") return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.018);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.022);
    } catch (_) {
      // Abaikan
    }
  }

  function playShutterNodes(ctx) {
    const now = ctx.currentTime;

    const triggerNoiseBurst = (startOffset, duration, freq, q, gainPeak) => {
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(freq, now + startOffset);
      filter.Q.setValueAtTime(q, now + startOffset);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainPeak, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now + startOffset);
    };

    // Mechanical shutter curtain 1 (open) + subtle camera body thump
    triggerNoiseBurst(0, 0.036, 2200, 1.3, 0.36);

    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = "triangle";
    thumpOsc.frequency.setValueAtTime(165, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(52, now + 0.032);
    thumpGain.gain.setValueAtTime(0.22, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.034);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.036);

    // Mechanical shutter curtain 2 (close click)
    triggerNoiseBurst(0.044, 0.03, 3600, 1.8, 0.3);
    triggerNoiseBurst(0.048, 0.016, 5400, 2.2, 0.14);
  }

  function playShutterSound() {
    if (!soundEnabled) return;
    try {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        ctx.resume()
          .then(() => {
            if (ctx.state === "running") playShutterNodes(ctx);
          })
          .catch(() => {});
        return;
      }
      playShutterNodes(ctx);
    } catch (_) {
      // Abaikan jika browser membatasi Web Audio API
    }
  }

  function initPreloader() {
    const preloaderEl = document.getElementById("preloader");
    const percentEl = document.getElementById("preloader-percent");
    const barEl = document.getElementById("preloader-bar");
    const statusEl = document.getElementById("preloader-status");
    const skipBtn = document.getElementById("preloader-skip");
    const enterBtn = document.getElementById("preloader-enter");

    const unlockAudio = () => {
      ensureAudioContext();
    };
    window.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
    window.addEventListener("touchstart", unlockAudio, { once: true, passive: true });
    window.addEventListener("keydown", unlockAudio, { once: true, passive: true });

    const revealSite = () => {
      document.body.classList.remove("is-preloading");
      document.body.classList.add("is-loaded");
      updateNavOnScroll();
      updateParallax();
    };

    let alreadyEntered = false;
    try {
      alreadyEntered = sessionStorage.getItem("portfolio-entered") === "1";
    } catch (_) {
      alreadyEntered = false;
    }

    if (!preloaderEl || prefersReducedMotion.matches || alreadyEntered) {
      if (preloaderEl) preloaderEl.hidden = true;
      revealSite();
      return;
    }

    document.body.classList.add("is-preloading");
    let finished = false;
    let progress = 0;
    const durationMs = 1350;
    const startTime = performance.now();

    function finishPreloader(immediate = false) {
      if (finished) return;
      finished = true;
      try {
        sessionStorage.setItem("portfolio-entered", "1");
      } catch (_) {
        // Abaikan jika sessionStorage dibatasi
      }
      if (percentEl) percentEl.textContent = "100";
      if (barEl) barEl.style.width = "100%";
      if (statusEl) statusEl.textContent = "Fokus terkunci.";

      playShutterSound();

      if (immediate) {
        preloaderEl.hidden = true;
        revealSite();
        return;
      }

      preloaderEl.classList.add("is-shuttering");
      window.setTimeout(() => {
        preloaderEl.classList.add("is-done");
        revealSite();
        window.setTimeout(() => {
          preloaderEl.hidden = true;
        }, 540);
      }, 180);
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        ensureAudioContext();
        finishPreloader(true);
      });
    }

    if (enterBtn) {
      enterBtn.addEventListener("click", () => {
        ensureAudioContext();
        finishPreloader(false);
      });
    }

    function step(now) {
      if (finished) return;
      const elapsed = Math.max(0, now - startTime);
      const ratio = Math.max(0, Math.min(1, elapsed / durationMs));
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      progress = Math.max(0, Math.min(100, Math.round(eased * 100)));

      if (percentEl) percentEl.textContent = String(progress);
      if (barEl) barEl.style.width = `${progress}%`;
      if (statusEl) {
        if (progress < 40) statusEl.textContent = "Membuka rana...";
        else if (progress < 80) statusEl.textContent = "Mengatur fokus lensa...";
        else if (progress < 100) statusEl.textContent = "Menyelaraskan cahaya...";
        else statusEl.textContent = "Fokus terkunci.";
      }

      if (ratio < 1) {
        window.requestAnimationFrame(step);
      } else if (enterBtn) {
        preloaderEl.classList.add("is-ready");
        enterBtn.hidden = false;
        if (skipBtn) skipBtn.hidden = true;
      } else {
        finishPreloader(false);
      }
    }

    window.requestAnimationFrame(step);
  }

  function initSoundControl() {
    try {
      const stored = localStorage.getItem("portfolio-sound");
      if (stored === "off") soundEnabled = false;
    } catch (_) {
      soundEnabled = true;
    }

    const syncSoundBtn = () => {
      if (!soundToggleBtn) return;
      soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
      soundToggleBtn.setAttribute(
        "aria-label",
        soundEnabled ? "Matikan efek suara" : "Aktifkan efek suara"
      );
    };
    syncSoundBtn();

    if (soundToggleBtn) {
      soundToggleBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        syncSoundBtn();
        try {
          localStorage.setItem("portfolio-sound", soundEnabled ? "on" : "off");
        } catch (_) {
          // Abaikan
        }
        if (soundEnabled) {
          ensureAudioContext();
          playUiClick();
        }
      });
    }

    document.addEventListener("click", (e) => {
      if (!soundEnabled) return;
      const control = e.target.closest("a[href], button:not(:disabled)");
      if (!control || control === soundToggleBtn) return;
      ensureAudioContext();
      playUiClick();
    });
  }

  function initViewSwitcher() {
    if (!viewSwitcherEl) return;
    const buttons = Array.from(viewSwitcherEl.querySelectorAll("[data-view-mode]"));
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.viewMode;
        if (!mode) {
          closeAllGalleryDropdowns();
          return;
        }
        if (mode !== galleryViewMode) {
          galleryViewMode = mode;
          buttons.forEach((b) => {
            const active = b.dataset.viewMode === mode;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });
          if (viewDropdownLabelEl) {
            viewDropdownLabelEl.textContent = btn.textContent.trim();
          }
          renderGallery();
        }
        closeAllGalleryDropdowns();
      });
    });
  }

  function initLightboxExtras() {
    if (lbZoomToggleBtn) {
      lbZoomToggleBtn.addEventListener("click", () => {
        setLightboxZoom(!isLightboxZoomed);
      });
    }
    if (lbLikeBtn) {
      lbLikeBtn.addEventListener("click", () => {
        const photo = filteredPhotos[currentIndex];
        if (photo) togglePhotoLike(photo.id);
      });
    }
    if (lbImageEl) {
      lbImageEl.addEventListener("click", () => {
        playUiClick();
        setLightboxZoom(!isLightboxZoomed);
      });
      lbImageEl.addEventListener("pointermove", (e) => {
        if (!isLightboxZoomed) return;
        const rect = lbImageEl.getBoundingClientRect();
        const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
        const relY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
        const xPct = (relX / rect.width) * 100;
        const yPct = (relY / rect.height) * 100;

        if (lbLoupeEl && lbFigureEl && lbFigureEl.classList.contains("is-loupe")) {
          const figRect = lbFigureEl.getBoundingClientRect();
          const zoomFactor = 2.6;
          const loupeX = e.clientX - figRect.left;
          const loupeY = e.clientY - figRect.top;
          const bgW = rect.width * zoomFactor;
          const bgH = rect.height * zoomFactor;
          const loupeHalf = lbLoupeEl.offsetWidth / 2 || 78;
          const bgX = -(relX * zoomFactor - loupeHalf);
          const bgY = -(relY * zoomFactor - loupeHalf);

          lbLoupeEl.style.left = `${loupeX}px`;
          lbLoupeEl.style.top = `${loupeY}px`;
          lbLoupeEl.style.backgroundImage = `url("${lbImageEl.currentSrc || lbImageEl.src}")`;
          lbLoupeEl.style.backgroundSize = `${bgW}px ${bgH}px`;
          lbLoupeEl.style.backgroundPosition = `${bgX}px ${bgY}px`;
          lbLoupeEl.classList.add("is-active");
        } else {
          lbImageEl.style.transformOrigin = `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`;
        }
      });
      lbImageEl.addEventListener("pointerleave", () => {
        if (lbLoupeEl) lbLoupeEl.classList.remove("is-active");
      });
    }
    if (lbCopyLinkBtn) {
      lbCopyLinkBtn.addEventListener("click", () => {
        const url = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(() => {});
        }
        if (lbCopyLabelEl) lbCopyLabelEl.textContent = "Tersalin!";
        window.setTimeout(() => {
          if (lbCopyLabelEl) lbCopyLabelEl.textContent = "Salin Link";
        }, 1600);
      });
    }
    if (lbInfoToggleBtn && lightboxEl) {
      lbInfoToggleBtn.addEventListener("click", () => {
        const focusMode = lightboxEl.classList.toggle("is-focus-mode");
        lbInfoToggleBtn.setAttribute("aria-pressed", String(focusMode));
        if (lbInfoLabelEl) {
          lbInfoLabelEl.textContent = focusMode ? "Tampilkan Info" : "Fokus Penuh";
        }
        playUiClick();
      });
    }
  }

  function openPhotoFromHash() {
    const hash = window.location.hash || "";
    if (!hash.startsWith("#foto-")) return;
    const id = hash.slice(6);
    const idx = filteredPhotos.findIndex((p) => p.id === id);
    if (idx !== -1) {
      openLightbox(idx);
    }
  }

  function initViewfinderCursor() {
    const cursorEl = document.getElementById("vf-cursor");
    if (
      !cursorEl ||
      prefersReducedMotion.matches ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let active = false;
    let magneticTarget = null;

    function tick() {
      curX += (targetX - curX) * 0.2;
      curY += (targetY - curY) * 0.2;
      cursorEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (active) {
        window.requestAnimationFrame(tick);
      }
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!active) {
          active = true;
          curX = targetX;
          curY = targetY;
          cursorEl.classList.add("is-visible");
          window.requestAnimationFrame(tick);
        }

        const target = e.target;
        const isPhoto = Boolean(target.closest(".photo-card, .marquee-item, .spiral-card, .list-row"));
        const isInteractive = !isPhoto && Boolean(target.closest("a, button"));
        cursorEl.classList.toggle("is-photo", isPhoto);
        cursorEl.classList.toggle("is-interactive", isInteractive);

        const mag = target.closest(".btn-primary, .btn-secondary, .nav-pill-action, .nav-pill-sound, .nav-pill-theme");
        if (magneticTarget && magneticTarget !== mag) {
          magneticTarget.style.transform = "";
          magneticTarget = null;
        }
        if (mag) {
          magneticTarget = mag;
          const rect = mag.getBoundingClientRect();
          const mx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 4.5;
          const my = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 4.5;
          mag.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
        }
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      active = false;
      cursorEl.classList.remove("is-visible", "is-photo", "is-interactive");
      if (magneticTarget) {
        magneticTarget.style.transform = "";
        magneticTarget = null;
      }
    });
  }

  function initGalleryExtras() {
    if (cameraFilterBarEl) {
      const camBtns = Array.from(cameraFilterBarEl.querySelectorAll("[data-cam-filter]"));
      camBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const cam = btn.dataset.camFilter || "Semua";
          if (cam !== activeCamera) {
            activeCamera = cam;
            camBtns.forEach((b) => {
              const active = b.dataset.camFilter === cam;
              b.classList.toggle("is-active", active);
              b.setAttribute("aria-pressed", String(active));
            });
            if (cameraDropdownLabelEl) {
              cameraDropdownLabelEl.textContent = cam;
            }
            renderGallery();
          }
          closeAllGalleryDropdowns();
        });
      });
    }

    if (lbSlideshowToggleBtn) {
      lbSlideshowToggleBtn.addEventListener("click", () => {
        const isPlaying = lbSlideshowToggleBtn.getAttribute("aria-pressed") === "true";
        if (isPlaying) stopSlideshow();
        else startSlideshow();
      });
    }
  }

  function initPhotobooth() {
    const stageEl = document.getElementById("pb-stage");
    const videoEl = document.getElementById("pb-video");
    const placeholderEl = document.getElementById("pb-placeholder");
    const statusMsgEl = document.getElementById("pb-status-msg");
    const countdownEl = document.getElementById("pb-countdown");
    const flashEl = document.getElementById("pb-flash");
    const frameListEl = document.getElementById("pb-frame-list");
    const filterListEl = document.getElementById("pb-filter-list");
    const captionInputEl = document.getElementById("pb-caption-input");
    const camToggleBtn = document.getElementById("pb-cam-toggle");
    const camLabelEl = document.getElementById("pb-cam-label");
    const captureBtn = document.getElementById("pb-capture-btn");
    const captureLabelEl = document.getElementById("pb-capture-label");
    const wallGridEl = document.getElementById("pb-wall-grid");
    const wallCountEl = document.getElementById("pb-wall-count");
    const clearWallBtn = document.getElementById("pb-clear-wall");

    if (!stageEl || !videoEl || !wallGridEl) return;

    const STORAGE_KEY = "portfolio-photobooth-wall";
    const TOKEN_STORAGE_KEY = "portfolio-photobooth-tokens";
    const pbConfig = window.PORTFOLIO_DATA?.photobooth || {};
    const rawSupabaseUrl = String(pbConfig.supabaseUrl || "").trim();
    let supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
    try {
      if (supabaseUrl) supabaseUrl = new URL(supabaseUrl).origin;
    } catch (_) {
      // Gunakan nilai apa adanya jika bukan URL valid
    }
    const supabaseAnonKey = String(pbConfig.supabaseAnonKey || "").trim();
    const bucketName = String(pbConfig.bucketName || "photobooth").trim() || "photobooth";
    const useSupabase = Boolean(supabaseUrl && supabaseAnonKey);

    let activeFrame = "polaroid";
    let activeFilter = "normal";
    let activeMode = "single";
    const modeListEl = document.getElementById("pb-mode-list");
    let mediaStream = null;
    let isCapturing = false;
    let wallItems = [];
    let ownTokens = {};

    try {
      const rawTokens = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (rawTokens) {
        const parsedTokens = JSON.parse(rawTokens);
        if (parsedTokens && typeof parsedTokens === "object") ownTokens = parsedTokens;
      }
    } catch (_) {
      ownTokens = {};
    }

    function saveOwnTokens() {
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(ownTokens));
      } catch (_) {
        // Abaikan jika penyimpanan penuh
      }
    }

    function createDeleteToken() {
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
      }
      return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    }

    function loadLocalWall() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) wallItems = parsed;
        }
      } catch (_) {
        wallItems = [];
      }
    }

    if (!useSupabase) {
      loadLocalWall();
    }

    function saveWall() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(wallItems.slice(0, 12)));
      } catch (_) {
        // Jika penuh, simpan lebih sedikit
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(wallItems.slice(0, 6)));
        } catch (__) {
          // Abaikan
        }
      }
    }

    function getSupabaseHeaders(extra = {}) {
      const headers = {
        apikey: supabaseAnonKey,
        ...extra
      };
      // Legacy JWT anon key (eyJ...) memerlukan header Authorization Bearer,
      // sedangkan Publishable key baru (sb_publishable_...) hanya memakai header apikey.
      if (!supabaseAnonKey.startsWith("sb_publishable_")) {
        headers.Authorization = `Bearer ${supabaseAnonKey}`;
      }
      return headers;
    }

    async function fetchSupabaseWall() {
      try {
        const endpoint = `${supabaseUrl}/rest/v1/photobooth_photos?select=id,image_url,caption,frame,created_at&order=created_at.desc&limit=36`;
        const res = await fetch(endpoint, { headers: getSupabaseHeaders() });
        if (!res.ok) throw new Error("Gagal memuat galeri photobooth");
        const rows = await res.json();
        wallItems = Array.isArray(rows)
          ? rows.map((row) => ({
              id: row.id,
              caption: row.caption || "",
              dataUrl: row.image_url,
              frame: row.frame || "polaroid"
            }))
          : [];
      } catch (_) {
        // Jika gagal terhubung ke Supabase, pertahankan state yang ada
      }
      renderWall();
    }

    async function dataUrlToBlob(dataUrl) {
      const res = await fetch(dataUrl);
      return res.blob();
    }

    async function uploadPhotoToSupabase(dataUrl, caption, frame) {
      const blob = await dataUrlToBlob(dataUrl);
      const fileName = `booth-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const uploadEndpoint = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucketName)}/${fileName}`;

      const uploadRes = await fetch(uploadEndpoint, {
        method: "POST",
        headers: getSupabaseHeaders({
          "Content-Type": "image/jpeg",
          "x-upsert": "false"
        }),
        body: blob
      });

      if (!uploadRes.ok) {
        const errText = await uploadRes.text().catch(() => "");
        throw new Error(`Gagal mengunggah foto ke Supabase Storage (${uploadRes.status}): ${errText}`);
      }

      const publicUrl = `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucketName)}/${fileName}`;
      const deleteToken = createDeleteToken();

      const insertRes = await fetch(`${supabaseUrl}/rest/v1/photobooth_photos`, {
        method: "POST",
        headers: getSupabaseHeaders({
          "Content-Type": "application/json",
          Prefer: "return=representation"
        }),
        body: JSON.stringify({
          image_url: publicUrl,
          storage_path: fileName,
          caption: caption.slice(0, 60),
          frame,
          delete_token: deleteToken
        })
      });

      if (!insertRes.ok) {
        const errText = await insertRes.text().catch(() => "");
        throw new Error(`Gagal menyimpan metadata foto ke Supabase (${insertRes.status}): ${errText}`);
      }

      const insertedRows = await insertRes.json();
      const created = Array.isArray(insertedRows) ? insertedRows[0] : insertedRows;
      if (!created || !created.id) {
        throw new Error("Respons Supabase tidak valid");
      }

      ownTokens[created.id] = deleteToken;
      saveOwnTokens();

      return {
        id: created.id,
        caption: created.caption || "",
        dataUrl: created.image_url || publicUrl,
        frame: created.frame || frame
      };
    }

    async function deletePhotoFromSupabase(photoId) {
      const token = ownTokens[photoId];
      if (!token) return false;

      const res = await fetch(`${supabaseUrl}/rest/v1/rpc/delete_photobooth_photo`, {
        method: "POST",
        headers: getSupabaseHeaders({
          "Content-Type": "application/json"
        }),
        body: JSON.stringify({
          p_id: photoId,
          p_token: token
        })
      });

      if (!res.ok) return false;
      const deleted = await res.json();
      if (deleted) {
        delete ownTokens[photoId];
        saveOwnTokens();
        return true;
      }
      return false;
    }

    async function triggerDownload(url, filename) {
      if (url.startsWith("data:")) {
        const temp = document.createElement("a");
        temp.href = url;
        temp.download = filename;
        temp.click();
        return;
      }
      try {
        const res = await fetch(url);
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        const temp = document.createElement("a");
        temp.href = objectUrl;
        temp.download = filename;
        document.body.appendChild(temp);
        temp.click();
        temp.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      } catch (_) {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    }

    function renderWall() {
      wallGridEl.innerHTML = "";
      if (wallCountEl) {
        wallCountEl.textContent = `${wallItems.length} foto tersimpan`;
      }

      const ownVisibleCount = useSupabase
        ? wallItems.filter((item) => Boolean(ownTokens[item.id])).length
        : wallItems.length;

      if (clearWallBtn) {
        clearWallBtn.textContent = useSupabase ? "Hapus Foto Saya" : "Bersihkan Semua";
        clearWallBtn.hidden = ownVisibleCount === 0;
      }

      if (wallItems.length === 0) {
        const empty = document.createElement("div");
        empty.className = "pb-wall-empty";
        empty.textContent = "Belum ada foto di dinding. Nyalakan kamera dan ambil foto pertama Anda!";
        wallGridEl.appendChild(empty);
        return;
      }

      wallItems.forEach((item) => {
        const card = document.createElement("article");
        card.className = "pb-wall-item";

        const img = document.createElement("img");
        img.src = item.dataUrl;
        img.alt = item.caption ? `Photobooth: ${item.caption}` : "Foto pengunjung photobooth";
        img.decoding = "async";
        img.loading = "lazy";

        card.appendChild(img);

        const isOwner = !useSupabase || Boolean(ownTokens[item.id]);
        if (isOwner) {
          const actions = document.createElement("div");
          actions.className = "pb-wall-actions";

          const dlLink = document.createElement("a");
          dlLink.className = "pb-wall-btn";
          dlLink.href = item.dataUrl;
          dlLink.download = `mirza-booth-${item.id}.jpg`;
          dlLink.textContent = "Unduh";
          dlLink.addEventListener("click", (event) => {
            event.preventDefault();
            triggerDownload(item.dataUrl, `mirza-booth-${item.id}.jpg`);
          });

          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "pb-wall-btn pb-wall-btn--del";
          delBtn.textContent = "Hapus";
          delBtn.addEventListener("click", async () => {
            if (!useSupabase) {
              wallItems = wallItems.filter((x) => x.id !== item.id);
              saveWall();
              renderWall();
              return;
            }
            delBtn.disabled = true;
            delBtn.textContent = "Menghapus...";
            const ok = await deletePhotoFromSupabase(item.id);
            if (ok) {
              wallItems = wallItems.filter((x) => x.id !== item.id);
              renderWall();
            } else {
              delBtn.disabled = false;
              delBtn.textContent = "Hapus";
            }
          });

          actions.appendChild(dlLink);
          actions.appendChild(delBtn);
          card.appendChild(actions);
        }

        wallGridEl.appendChild(card);
      });
    }

    function stopCamera() {
      if (mediaStream) {
        mediaStream.getTracks().forEach((t) => t.stop());
        mediaStream = null;
      }
      videoEl.srcObject = null;
      if (placeholderEl) placeholderEl.hidden = false;
      if (statusMsgEl) statusMsgEl.textContent = "Kamera dimatikan. Nyalakan kembali untuk berfoto.";
      if (camToggleBtn) camToggleBtn.classList.remove("is-cam-on");
      if (camLabelEl) camLabelEl.textContent = "Nyalakan Kamera";
      if (captureBtn) captureBtn.disabled = true;
    }

    async function startCamera() {
      if (window.isSecureContext === false) {
        if (statusMsgEl) {
          statusMsgEl.textContent =
            "Akses kamera hanya aktif di HTTPS atau localhost. Saat dibuka lewat alamat IP HTTP (misal 192.168.x.x), browser HP otomatis memblokir kamera.";
        }
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (statusMsgEl) {
          statusMsgEl.textContent = "Browser ini tidak mendukung akses kamera. Coba buka di Chrome atau Edge terbaru.";
        }
        return;
      }
      if (statusMsgEl) statusMsgEl.textContent = "Meminta izin kamera...";
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false
        });
        videoEl.srcObject = mediaStream;
        await videoEl.play();
        if (placeholderEl) placeholderEl.hidden = true;
        if (camToggleBtn) camToggleBtn.classList.add("is-cam-on");
        if (camLabelEl) camLabelEl.textContent = "Matikan Kamera";
        if (captureBtn) captureBtn.disabled = false;
      } catch (_) {
        if (statusMsgEl) {
          statusMsgEl.textContent = "Akses kamera ditolak atau tidak ditemukan. Izinkan kamera di pengaturan browser lalu coba lagi.";
        }
      }
    }

    if (camToggleBtn) {
      camToggleBtn.addEventListener("click", () => {
        if (mediaStream) stopCamera();
        else startCamera();
      });
    }

    if (frameListEl) {
      const frameBtns = Array.from(frameListEl.querySelectorAll("[data-pb-frame]"));
      frameBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const frame = btn.dataset.pbFrame || "polaroid";
          activeFrame = frame;
          frameBtns.forEach((b) => {
            const active = b.dataset.pbFrame === frame;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });
          stageEl.classList.remove("frame-polaroid", "frame-film", "frame-neon", "frame-editorial");
          stageEl.classList.add(`frame-${frame}`);
        });
      });
    }

    if (modeListEl) {
      const modeBtns = Array.from(modeListEl.querySelectorAll("[data-pb-mode]"));
      modeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.pbMode === "strip" ? "strip" : "single";
          activeMode = mode;
          modeBtns.forEach((b) => {
            const active = b.dataset.pbMode === mode;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });
          if (captureLabelEl && !isCapturing) {
            captureLabelEl.textContent = mode === "strip" ? "Ambil Strip 3 Pose" : "Ambil Foto (3-2-1)";
          }
          playUiClick();
        });
      });
    }

    if (filterListEl) {
      const filterBtns = Array.from(filterListEl.querySelectorAll("[data-pb-filter]"));
      filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const flt = btn.dataset.pbFilter || "normal";
          activeFilter = flt;
          filterBtns.forEach((b) => {
            const active = b.dataset.pbFilter === flt;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });
          videoEl.classList.remove("filter-bw", "filter-warm", "filter-cyan");
          if (flt !== "normal") videoEl.classList.add(`filter-${flt}`);
        });
      });
    }

    function getCanvasFilterCss(flt) {
      if (flt === "bw") return "grayscale(100%) contrast(1.12)";
      if (flt === "warm") return "sepia(0.28) saturate(1.22) contrast(1.06)";
      if (flt === "cyan") return "hue-rotate(-14deg) saturate(1.18) contrast(1.08) brightness(0.96)";
      return "none";
    }

    function drawFrameBase(ctx, outW, outH) {
      let padX = 44;
      let padTop = 44;
      let padBottom = 136;

      if (activeFrame === "polaroid") {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, outW, outH);
      } else if (activeFrame === "film") {
        padX = 76;
        padTop = 48;
        padBottom = 122;
        ctx.fillStyle = "#0d0f14";
        ctx.fillRect(0, 0, outW, outH);
        ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
        for (let y = 30; y < outH - 30; y += 54) {
          ctx.fillRect(22, y, 26, 30);
          ctx.fillRect(outW - 48, y, 26, 30);
        }
      } else if (activeFrame === "neon") {
        padX = 40;
        padTop = 40;
        padBottom = 130;
        const grad = ctx.createLinearGradient(0, 0, outW, outH);
        grad.addColorStop(0, "#0a1024");
        grad.addColorStop(1, "#161d3a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, outW, outH);
        ctx.strokeStyle = "#38d9f5";
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, outW - 20, outH - 20);
      } else if (activeFrame === "editorial") {
        ctx.fillStyle = "#f4efe6";
        ctx.fillRect(0, 0, outW, outH);
        ctx.strokeStyle = "#cfc5b2";
        ctx.lineWidth = 3;
        ctx.strokeRect(18, 18, outW - 36, outH - 36);
      }
      return { padX, padTop, padBottom };
    }

    function drawMirroredVideoCrop(ctx, destX, destY, destW, destH) {
      const vw = videoEl.videoWidth || 1280;
      const vh = videoEl.videoHeight || 960;
      const targetRatio = destW / destH;
      const srcRatio = vw / vh;
      let sx = 0;
      let sy = 0;
      let sw = vw;
      let sh = vh;
      if (srcRatio > targetRatio) {
        sw = vh * targetRatio;
        sx = (vw - sw) / 2;
      } else {
        sh = vw / targetRatio;
        sy = (vh - sh) / 2;
      }
      ctx.save();
      ctx.filter = getCanvasFilterCss(activeFilter);
      ctx.translate(destX + destW, destY);
      ctx.scale(-1, 1);
      ctx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, destW, destH);
      ctx.restore();
    }

    function drawFrameStamp(ctx, outW, outH, padX, padBottom, scale = 1) {
      const caption = (captionInputEl?.value || "").trim() || "Visitor Booth";
      const dateStr = new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
      const isDarkFrame = activeFrame === "film" || activeFrame === "neon";

      ctx.fillStyle = isDarkFrame ? "#f8fafc" : "#0f172a";
      ctx.font = `700 ${Math.round(28 * scale)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText(caption, padX, outH - padBottom + Math.round(54 * scale));

      ctx.fillStyle = activeFrame === "neon" ? "#38d9f5" : isDarkFrame ? "#94a3b8" : "#64748b";
      ctx.font = `500 ${Math.round(18 * scale)}px "JetBrains Mono", monospace`;
      ctx.fillText(`MIRZA STUDIO · ${dateStr}`, padX, outH - padBottom + Math.round(92 * scale));

      if (activeFrame === "film") {
        ctx.textAlign = "right";
        ctx.fillText("35MM · A6400", outW - padX, outH - padBottom + Math.round(92 * scale));
      }
    }

    function renderFramedPhoto() {
      const outW = 900;
      const outH = 780;
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      const { padX, padTop, padBottom } = drawFrameBase(ctx, outW, outH);
      drawMirroredVideoCrop(ctx, padX, padTop, outW - padX * 2, outH - padTop - padBottom);
      drawFrameStamp(ctx, outW, outH, padX, padBottom, 1);
      return canvas.toDataURL("image/jpeg", 0.86);
    }

    function captureSnapshotCanvas(w, h) {
      const snap = document.createElement("canvas");
      snap.width = w;
      snap.height = h;
      const sctx = snap.getContext("2d");
      if (!sctx) return null;
      drawMirroredVideoCrop(sctx, 0, 0, w, h);
      return snap;
    }

    function renderStripPhoto(snaps) {
      const outW = 620;
      const outH = 1480;
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      const { padX, padTop, padBottom } = drawFrameBase(ctx, outW, outH);
      const gap = 24;
      const slotW = outW - padX * 2;
      const availH = outH - padTop - padBottom - gap * (snaps.length - 1);
      const slotH = Math.floor(availH / snaps.length);

      snaps.forEach((snap, idx) => {
        const y = padTop + idx * (slotH + gap);
        ctx.drawImage(snap, padX, y, slotW, slotH);
      });
      drawFrameStamp(ctx, outW, outH, padX, padBottom, 0.88);
      return canvas.toDataURL("image/jpeg", 0.86);
    }

    function runCountdown(labelPrefix = "") {
      return new Promise((resolve) => {
        let count = 3;
        if (countdownEl) {
          countdownEl.textContent = labelPrefix ? `${labelPrefix} · ${count}` : String(count);
          countdownEl.hidden = false;
        }
        const timer = window.setInterval(() => {
          count -= 1;
          if (count > 0) {
            if (countdownEl) {
              countdownEl.textContent = labelPrefix ? `${labelPrefix} · ${count}` : String(count);
            }
            playUiClick();
            return;
          }
          window.clearInterval(timer);
          if (countdownEl) countdownEl.hidden = true;
          playShutterSound();
          if (flashEl) {
            flashEl.classList.add("is-flashing");
            window.setTimeout(() => flashEl.classList.remove("is-flashing"), 200);
          }
          resolve();
        }, 780);
      });
    }

    if (captureBtn) {
      captureBtn.addEventListener("click", async () => {
        if (!mediaStream || isCapturing) return;
        isCapturing = true;
        captureBtn.disabled = true;

        let dataUrl = null;
        if (activeMode === "strip") {
          const snaps = [];
          for (let i = 1; i <= 3; i += 1) {
            await runCountdown(`Pose ${i}/3`);
            const snap = captureSnapshotCanvas(640, 480);
            if (snap) snaps.push(snap);
            if (i < 3) {
              await new Promise((r) => window.setTimeout(r, 420));
            }
          }
          if (snaps.length === 3) {
            dataUrl = renderStripPhoto(snaps);
          }
        } else {
          await runCountdown("");
          dataUrl = renderFramedPhoto();
        }

        const captionText = (captionInputEl?.value || "").trim();
        const resetCaptureBtn = () => {
          if (captureLabelEl) {
            captureLabelEl.textContent = activeMode === "strip" ? "Ambil Strip 3 Pose" : "Ambil Foto (3-2-1)";
          }
          isCapturing = false;
          if (mediaStream) captureBtn.disabled = false;
        };

        if (!dataUrl) {
          resetCaptureBtn();
          return;
        }

        if (!useSupabase) {
          wallItems.unshift({
            id: Date.now(),
            caption: captionText,
            dataUrl
          });
          wallItems = wallItems.slice(0, 12);
          saveWall();
          renderWall();
          resetCaptureBtn();
          return;
        }

        if (captureLabelEl) captureLabelEl.textContent = "Mengunggah...";
        uploadPhotoToSupabase(dataUrl, captionText, activeFrame)
          .then((uploadedItem) => {
            wallItems.unshift(uploadedItem);
            renderWall();
          })
          .catch(() => {
            if (wallCountEl) {
              wallCountEl.textContent = "Gagal mengunggah ke Supabase. Coba lagi.";
            }
          })
          .finally(resetCaptureBtn);
      });
    }

    if (clearWallBtn) {
      clearWallBtn.addEventListener("click", async () => {
        if (!useSupabase) {
          wallItems = [];
          saveWall();
          renderWall();
          return;
        }
        const ownItems = wallItems.filter((item) => Boolean(ownTokens[item.id]));
        if (ownItems.length === 0) return;

        clearWallBtn.disabled = true;
        clearWallBtn.textContent = "Menghapus...";
        for (const item of ownItems) {
          const ok = await deletePhotoFromSupabase(item.id);
          if (ok) {
            wallItems = wallItems.filter((x) => x.id !== item.id);
          }
        }
        clearWallBtn.disabled = false;
        renderWall();
      });
    }

    if (useSupabase) {
      fetchSupabaseWall();
    } else {
      renderWall();
    }
  }

  function initMusicPlayer() {
    const playerEl = document.getElementById("music-player");
    const audioEl = document.getElementById("bg-music");
    const toggleBtn = document.getElementById("music-toggle");
    const statusEl = document.getElementById("music-status");
    if (!playerEl || !audioEl || !toggleBtn) return;

    audioEl.volume = 0.45;
    let isPlaying = false;

    function setPlayingState(playing) {
      isPlaying = Boolean(playing);
      playerEl.classList.toggle("is-playing", isPlaying);
      toggleBtn.setAttribute("aria-pressed", String(isPlaying));
      toggleBtn.setAttribute(
        "aria-label",
        isPlaying
          ? "Jeda lagu An Art Gallery Could Never Be as Unique as You oleh mrld"
          : "Putar lagu An Art Gallery Could Never Be as Unique as You oleh mrld"
      );
      if (statusEl && isPlaying) {
        statusEl.textContent = "mrld · Diputar";
      } else if (statusEl && statusEl.textContent.startsWith("mrld")) {
        statusEl.textContent = "mrld";
      }
    }

    audioEl.addEventListener("error", () => {
      setPlayingState(false);
      if (statusEl) {
        statusEl.textContent = "Taruh assets/audio/an-art-gallery.mp3";
      }
    });

    toggleBtn.addEventListener("click", async () => {
      if (!audioEl.paused) {
        audioEl.pause();
        setPlayingState(false);
        return;
      }

      try {
        await audioEl.play();
        setPlayingState(true);
      } catch (_) {
        setPlayingState(false);
        if (statusEl) {
          statusEl.textContent = "Taruh assets/audio/an-art-gallery.mp3";
        }
      }
    });
  }

  initSoundControl();
  initMusicPlayer();
  initGalleryDropdowns();
  initViewSwitcher();
  initGalleryExtras();
  initLightboxExtras();
  initPhotobooth();
  renderSiteInfo();
  renderMarquee();
  renderFilters();
  renderGallery();
  fetchPhotoLikes();
  observeRevealElements();
  updateParallax();
  updateScrollProgress();
  // Latar darkroom tenang tanpa partikel konstelasi tech
  const particleCanvasEl = document.getElementById("particle-canvas");
  if (particleCanvasEl) particleCanvasEl.style.display = "none";
  function initViewfinderAF() {
    const viewfinderEl = document.getElementById("hero-viewfinder");
    const reticleEl = document.getElementById("vf-af-reticle");
    if (!viewfinderEl || !reticleEl) return;
    if (prefersReducedMotion.matches || !finePointerQuery.matches) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;
    let active = false;

    const tick = () => {
      curX += (targetX - curX) * 0.18;
      curY += (targetY - curY) * 0.18;
      reticleEl.style.left = `${curX.toFixed(1)}px`;
      reticleEl.style.top = `${curY.toFixed(1)}px`;
      if (active || Math.abs(targetX - curX) > 0.3 || Math.abs(targetY - curY) > 0.3) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    viewfinderEl.addEventListener("pointerenter", (e) => {
      const rect = viewfinderEl.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      curX = targetX;
      curY = targetY;
      active = true;
      reticleEl.classList.add("is-tracking");
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    });

    viewfinderEl.addEventListener("pointermove", (e) => {
      const rect = viewfinderEl.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      const locked = Boolean(e.target.closest(".hero-title, .btn-primary, .btn-secondary, .marquee-item"));
      reticleEl.classList.toggle("is-locked", locked);
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    });

    viewfinderEl.addEventListener("pointerleave", () => {
      active = false;
      reticleEl.classList.remove("is-tracking", "is-locked");
    });
  }

  initViewfinderCursor();
  initViewfinderAF();
  initPreloader();
  openPhotoFromHash();
})();
