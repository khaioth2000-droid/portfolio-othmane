(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  // 1. Header scroll separation and mobile menu drawer
  const siteHeader = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function syncHeaderState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", syncHeaderState, { passive: true });
  syncHeaderState();

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // 2. Render Showreel Video Grids (Google Drive)
  const verticalGrid = document.getElementById("verticalGrid");
  const horizontalGrid = document.getElementById("horizontalGrid");
  const verticalShelf = document.getElementById("verticalShelf");
  const horizontalShelf = document.getElementById("horizontalShelf");

  function createVideoCard(video) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `video-card video-card--${video.orientation}`;
    btn.setAttribute("data-open-video", video.id);

    const thumbWrap = document.createElement("div");
    thumbWrap.className = "video-thumb";

    const img = document.createElement("img");
    img.src = video.thumb;
    img.alt = video.title;
    img.loading = "lazy";

    const orb = document.createElement("span");
    orb.className = "play-orb";
    orb.setAttribute("aria-hidden", "true");
    orb.innerHTML = `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>`;

    thumbWrap.appendChild(img);
    thumbWrap.appendChild(orb);

    const body = document.createElement("div");
    body.className = "video-body";

    const meta = document.createElement("span");
    meta.className = "video-meta";
    meta.textContent = video.meta;

    const title = document.createElement("h4");
    title.className = "video-title";
    title.textContent = video.title;

    const summary = document.createElement("p");
    summary.className = "video-summary";
    summary.textContent = video.summary;

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(summary);

    btn.appendChild(thumbWrap);
    btn.appendChild(body);
    return btn;
  }

  if (verticalGrid && horizontalGrid) {
    data.videos.forEach((v) => {
      const card = createVideoCard(v);
      if (v.orientation === "vertical") {
        verticalGrid.appendChild(card);
      } else {
        horizontalGrid.appendChild(card);
      }
    });
  }

  const filterTabs = document.querySelectorAll("[data-filter]");
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.getAttribute("data-filter");
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (verticalShelf) verticalShelf.classList.toggle("is-hidden", filter === "horizontal");
      if (horizontalShelf) horizontalShelf.classList.toggle("is-hidden", filter === "vertical");
    });
  });

  // 3. Cinema Lightbox Modal for Google Drive Videos
  const videoModal = document.getElementById("videoModal");
  const videoModalDialog = document.getElementById("videoModalDialog");
  const videoModalTitle = document.getElementById("videoModalTitle");
  const videoModalMeta = document.getElementById("videoModalMeta");
  const videoModalDesc = document.getElementById("videoModalDesc");
  const videoIframe = document.getElementById("videoIframe");
  const videoDriveLink = document.getElementById("videoDriveLink");
  const closeVideoModalBtn = document.getElementById("closeVideoModal");
  const prevVideoBtn = document.getElementById("prevVideoBtn");
  const nextVideoBtn = document.getElementById("nextVideoBtn");
  const videoPlayerWrap = document.getElementById("videoPlayerWrap");

  let activeVideoIndex = -1;
  let lastTriggerEl = null;

  function openVideoByIndex(index, triggerEl) {
    const list = data.videos;
    if (!list.length) return;
    activeVideoIndex = (index + list.length) % list.length;
    const item = list[activeVideoIndex];
    if (triggerEl) lastTriggerEl = triggerEl;

    videoModalDialog.classList.toggle("is-vertical", item.orientation === "vertical");
    videoModalTitle.textContent = item.title;
    videoModalMeta.textContent = item.meta;
    videoModalDesc.textContent = item.summary;
    if (videoPlayerWrap) {
      videoPlayerWrap.style.backgroundImage = `linear-gradient(rgba(3,8,21,0.28), rgba(3,8,21,0.28)), url("${item.thumb}")`;
    }
    videoIframe.src = `https://drive.google.com/file/d/${item.driveId}/preview`;
    videoDriveLink.href = `https://drive.google.com/file/d/${item.driveId}/view?usp=sharing`;

    videoModal.hidden = false;
    document.body.style.overflow = "hidden";
    closeVideoModalBtn.focus();
  }

  function closeVideoModal() {
    videoModal.hidden = true;
    videoIframe.src = "about:blank";
    document.body.style.overflow = "";
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  document.addEventListener("click", (ev) => {
    const trigger = ev.target.closest("[data-open-video]");
    if (trigger) {
      const vidId = trigger.getAttribute("data-open-video");
      const idx = data.videos.findIndex((v) => v.id === vidId);
      if (idx !== -1) openVideoByIndex(idx, trigger);
    }
  });

  if (closeVideoModalBtn) closeVideoModalBtn.addEventListener("click", closeVideoModal);
  if (prevVideoBtn) prevVideoBtn.addEventListener("click", () => openVideoByIndex(activeVideoIndex - 1));
  if (nextVideoBtn) nextVideoBtn.addEventListener("click", () => openVideoByIndex(activeVideoIndex + 1));

  if (videoModal) {
    videoModal.addEventListener("click", (ev) => {
      if (ev.target === videoModal) closeVideoModal();
    });
  }

  // 4. Interactive KH Dreamland Identity Lab
  const khLogoHero = document.getElementById("khLogoHero");
  const khScale64 = document.getElementById("khScale64");
  const khScale32 = document.getElementById("khScale32");
  const khScale16 = document.getElementById("khScale16");
  const khLogoNote = document.getElementById("khLogoNote");
  const khSpecimenStage = document.getElementById("khSpecimenStage");
  const khSurfaceToggle = document.getElementById("khSurfaceToggle");
  const logoButtons = document.querySelectorAll("[data-logo]");

  function renderKhLogo(key) {
    const entry = data.khLogos[key];
    if (!entry) return;
    if (khLogoHero) khLogoHero.innerHTML = entry.svg;
    if (khScale64) khScale64.innerHTML = entry.svg;
    if (khScale32) khScale32.innerHTML = entry.svg;
    if (khScale16) khScale16.innerHTML = entry.svg;
    if (khLogoNote) khLogoNote.textContent = entry.note;
  }

  renderKhLogo("c");

  logoButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-logo");
      logoButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderKhLogo(key);
    });
  });

  if (khSurfaceToggle && khSpecimenStage) {
    khSurfaceToggle.addEventListener("click", () => {
      const nextDark = !khSpecimenStage.classList.contains("is-dark");
      khSpecimenStage.classList.toggle("is-dark", nextDark);
      khSurfaceToggle.setAttribute("aria-pressed", String(nextDark));
      khSurfaceToggle.textContent = nextDark ? "Revenir sur fond clair" : "Tester sur fond sombre";
    });
  }

  // 5. Render and Filter Tools Grid
  const toolsGrid = document.getElementById("toolsGrid");
  const toolFilterBtns = document.querySelectorAll("[data-tool-filter]");

  function renderTools(category) {
    if (!toolsGrid || !data.tools) return;
    toolsGrid.innerHTML = "";
    const filtered = category === "all"
      ? data.tools
      : data.tools.filter((t) => t.category === category);

    filtered.forEach((tool) => {
      const row = document.createElement("article");
      row.className = "tool-row";

      const icon = document.createElement("div");
      icon.className = "tool-icon";
      icon.innerHTML = tool.svg;

      const info = document.createElement("div");
      info.className = "tool-info";

      const role = document.createElement("p");
      role.className = "item-meta";
      role.textContent = tool.role;

      const title = document.createElement("h3");
      title.className = "item-title";
      title.textContent = tool.name;

      const desc = document.createElement("p");
      desc.className = "tool-desc";
      desc.textContent = tool.usage;

      info.appendChild(role);
      info.appendChild(title);
      info.appendChild(desc);

      row.appendChild(icon);
      row.appendChild(info);
      toolsGrid.appendChild(row);
    });
  }

  renderTools("all");

  toolFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-tool-filter");
      toolFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderTools(cat);
    });
  });

  // 6. Interactive HTML Demo Viewer Modal
  const demoModal = document.getElementById("demoModal");
  const demoModalTitle = document.getElementById("demoModalTitle");
  const demoModalMeta = document.getElementById("demoModalMeta");
  const demoIframe = document.getElementById("demoIframe");
  const demoNewTabLink = document.getElementById("demoNewTabLink");
  const closeDemoModalBtn = document.getElementById("closeDemoModal");

  let lastDemoTrigger = null;

  function openDemo(key, triggerEl) {
    const item = data.demos[key];
    if (!item || !demoModal) return;
    if (triggerEl) lastDemoTrigger = triggerEl;
    demoModalTitle.textContent = item.title;
    demoModalMeta.textContent = item.meta;
    demoIframe.src = item.url;
    demoNewTabLink.href = item.url;
    demoModal.hidden = false;
    document.body.style.overflow = "hidden";
    closeDemoModalBtn.focus();
  }

  function closeDemoModal() {
    demoModal.hidden = true;
    demoIframe.src = "about:blank";
    document.body.style.overflow = "";
    if (lastDemoTrigger && typeof lastDemoTrigger.focus === "function") {
      lastDemoTrigger.focus();
    }
  }

  document.querySelectorAll("[data-open-demo]").forEach((btn) => {
    btn.addEventListener("click", () => openDemo(btn.getAttribute("data-open-demo"), btn));
  });

  if (closeDemoModalBtn) closeDemoModalBtn.addEventListener("click", closeDemoModal);
  if (demoModal) {
    demoModal.addEventListener("click", (ev) => {
      if (ev.target === demoModal) closeDemoModal();
    });
  }

  // Global keyboard shortcuts for modals
  document.addEventListener("keydown", (ev) => {
    if (videoModal && !videoModal.hidden) {
      if (ev.key === "Escape") closeVideoModal();
      if (ev.key === "ArrowLeft") openVideoByIndex(activeVideoIndex - 1);
      if (ev.key === "ArrowRight") openVideoByIndex(activeVideoIndex + 1);
    } else if (demoModal && !demoModal.hidden) {
      if (ev.key === "Escape") closeDemoModal();
    }
  });

  // 7. Copy Email Action
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.getAttribute("data-email");
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = "Copié";
      } catch (e) {
        copyEmailBtn.textContent = email;
      }
      setTimeout(() => {
        copyEmailBtn.textContent = "Copier";
      }, 2200);
    });
  }
})();
