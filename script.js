
/* =====================================================
   SHARAFAT ABBAS | COMPLETE PORTFOLIO JAVASCRIPT
   Supabase Dynamic Category Galleries
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* =====================================================
     1. SUPABASE CONNECTION
  ===================================================== */

  const SUPABASE_URL =
    "https://qdhowqjuebbftgdbzjdj.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_6Gqd_7yUkkhmU7VqG9bqcQ_FbJNPpAs";

  const BUCKET = "portfolio-assets";

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  let allProjects = [];
  let activeImages = [];
  let activeIndex = 0;

  /* =====================================================
     2. CATEGORY CONFIGURATION
  ===================================================== */

  const categories = {
    logo: "Logo Design",
    graphic: "Graphic Design",
    thumbnail: "YouTube Thumbnails",
    photo: "Photo Editing",
    tile: "Ceramic Tile Design",
    other: "Other"
  };

  /* =====================================================
     3. MOBILE NAVIGATION
  ===================================================== */

  const menuToggle = $("#menuToggle");
  const navMenu = $("#navMenu");

  function closeMenu() {
    if (!menuToggle || !navMenu) return;

    navMenu.classList.remove("open", "active");
    menuToggle.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const open = !navMenu.classList.contains("open");

      navMenu.classList.toggle("open", open);
      navMenu.classList.toggle("active", open);
      menuToggle.classList.toggle("active", open);
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    $$("a", navMenu).forEach(link => {
      link.addEventListener("click", closeMenu);
    });
  }

  /* =====================================================
     4. CURRENT YEAR
  ===================================================== */

  const year = $("#currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  /* =====================================================
     5. NAVBAR SCROLL EFFECT
  ===================================================== */

  const navbar = $(".navbar");

  function updateNavbar() {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 30);
    }
  }

  window.addEventListener("scroll", updateNavbar, {
    passive: true
  });

  updateNavbar();

  /* =====================================================
     6. SCROLL REVEAL ANIMATION
  ===================================================== */

  const revealElements = $$(".reveal");

  if ("IntersectionObserver" in window) {

    document.documentElement.classList.add("reveal-enabled");

    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: "0px 0px 40px 0px"
    });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {
    revealElements.forEach(element => {
      element.classList.add("show");
    });
  }

  /* =====================================================
     7. ACTIVE NAVBAR LINKS
  ===================================================== */

  const navLinks = $$(".nav-menu a, #navMenu a");
  const sections = $$("section[id]");

  function setActiveLink(id) {
    navLinks.forEach(link => {
      const href = link.getAttribute("href");
      const active = href === "#" + id;

      link.classList.toggle("active", active);

      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      const href = link.getAttribute("href") || "";

      if (href.startsWith("#") && href.length > 1) {
        setActiveLink(href.substring(1));
      }
    });
  });

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length) {
        setActiveLink(visible[0].target.id);
      }
    }, {
      rootMargin: "-25% 0px -60% 0px",
      threshold: [0, 0.2, 0.5, 1]
    });

    sections.forEach(section => {
      sectionObserver.observe(section);
    });
  }

  /* =====================================================
     8. PORTFOLIO FILTER BUTTONS
  ===================================================== */

  const filterButtons = $$(".filter-btn");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {

      filterButtons.forEach(btn => {
        btn.classList.toggle("active", btn === button);
      });

      const filter = button.dataset.filter || "all";

      $$(".portfolio-item").forEach(card => {
        const match =
          filter === "all" ||
          card.dataset.category === filter;

        card.hidden = !match;
        card.classList.toggle("hide", !match);
      });

    });
  });

  /* =====================================================
     9. CREATE GALLERY INTERFACE
  ===================================================== */

  const galleryRoot = document.createElement("div");

  galleryRoot.id = "portfolioGallery";

  galleryRoot.innerHTML = `
    <div class="gallery-panel" role="dialog"
      aria-modal="true" aria-labelledby="galleryHeading">

      <header class="gallery-topbar">
        <div>
          <p class="gallery-kicker">SELECTED WORK</p>
          <h2 id="galleryHeading">Portfolio Gallery</h2>
          <p class="gallery-subtitle">Explore my creative projects</p>
        </div>

        <button class="gallery-close" type="button"
          aria-label="Close gallery">&times;</button>
      </header>

      <div class="gallery-grid"></div>

      <p class="gallery-empty" hidden>
        No images available in this category yet.
      </p>
    </div>

    <div class="gallery-viewer" aria-hidden="true">
      <button class="viewer-close" type="button">&times;</button>
      <button class="viewer-prev" type="button">&#10094;</button>

      <figure class="viewer-figure">
        <img class="viewer-image" src="" alt="">
        <figcaption class="viewer-caption"></figcaption>
      </figure>

      <button class="viewer-next" type="button">&#10095;</button>

      <div class="viewer-count"></div>
    </div>
  `;

  document.body.appendChild(galleryRoot);

  const galleryGrid = $(".gallery-grid", galleryRoot);
  const galleryHeading = $("#galleryHeading", galleryRoot);
  const galleryEmpty = $(".gallery-empty", galleryRoot);

  const viewer = $(".gallery-viewer", galleryRoot);
  const viewerImage = $(".viewer-image", galleryRoot);
  const viewerCaption = $(".viewer-caption", galleryRoot);
  const viewerCount = $(".viewer-count", galleryRoot);

  /* =====================================================
     10. OPEN CATEGORY GALLERY
  ===================================================== */

  function openGallery(category) {

    const categoryProjects = allProjects.filter(project =>
      project.category === category &&
      project.is_published === true &&
      project.media_type === "image" &&
      project.file_url
    );

    galleryHeading.textContent =
      categories[category] || "Portfolio Gallery";

    activeImages = categoryProjects.map(project => ({
      src: project.file_url,
      alt: project.title || "Portfolio image",
      caption: project.title || "Portfolio Project"
    }));

    activeIndex = 0;
    galleryGrid.replaceChildren();

    activeImages.forEach((image, index) => {

      const tile = document.createElement("button");
      tile.className = "gallery-tile";
      tile.type = "button";

      const img = document.createElement("img");
      img.src = image.src;
      img.alt = image.alt;
      img.loading = "lazy";

      const caption = document.createElement("span");
      caption.textContent = image.caption;

      tile.append(img, caption);

      tile.addEventListener("click", () => {
        showViewer(index);
      });

      galleryGrid.appendChild(tile);
    });

    galleryEmpty.hidden = activeImages.length > 0;

    galleryRoot.classList.add("is-open");
    galleryRoot.setAttribute("aria-hidden", "false");

    document.body.classList.add("gallery-open");
  }

  /* =====================================================
     11. CLOSE GALLERY
  ===================================================== */

  function closeGallery() {

    galleryRoot.classList.remove("is-open");
    galleryRoot.setAttribute("aria-hidden", "true");

    hideViewer();

    document.body.classList.remove("gallery-open");
  }

  $(".gallery-close", galleryRoot).addEventListener(
    "click", closeGallery
  );

  /* =====================================================
     12. FULLSCREEN IMAGE VIEWER
  ===================================================== */

  function showViewer(index) {

    if (!activeImages.length) return;

    activeIndex =
      (index + activeImages.length) % activeImages.length;

    const image = activeImages[activeIndex];

    viewerImage.src = image.src;
    viewerImage.alt = image.alt;

    viewerCaption.textContent = image.caption;

    viewerCount.textContent =
      `${activeIndex + 1} / ${activeImages.length}`;

    viewer.classList.add("is-open");
    viewer.setAttribute("aria-hidden", "false");
  }

  function hideViewer() {

    viewer.classList.remove("is-open");
    viewer.setAttribute("aria-hidden", "true");

    viewerImage.removeAttribute("src");
  }

  function moveViewer(step) {
    if (activeImages.length > 1) {
      showViewer(activeIndex + step);
    }
  }

  $(".viewer-close", galleryRoot).addEventListener(
    "click", hideViewer
  );

  $(".viewer-prev", galleryRoot).addEventListener(
    "click", () => moveViewer(-1)
  );

  $(".viewer-next", galleryRoot).addEventListener(
    "click", () => moveViewer(1)
  );

  /* =====================================================
     13. KEYBOARD AND MOBILE SWIPE
  ===================================================== */

  document.addEventListener("keydown", event => {

    if (!galleryRoot.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      if (viewer.classList.contains("is-open")) {
        hideViewer();
      } else {
        closeGallery();
      }
    }

    if (viewer.classList.contains("is-open")) {
      if (event.key === "ArrowRight") moveViewer(1);
      if (event.key === "ArrowLeft") moveViewer(-1);
    }
  });

  let touchStartX = 0;

  viewer.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  viewer.addEventListener("touchend", event => {

    const difference =
      event.changedTouches[0].screenX - touchStartX;

    if (Math.abs(difference) > 45) {
      moveViewer(difference < 0 ? 1 : -1);
    }

  }, { passive: true });

  /* =====================================================
     14. LOAD SUPABASE PROJECTS
  ===================================================== */

  async function loadPortfolio() {

    const portfolioContainer = $(".portfolio-grid");

    if (!portfolioContainer) {
      console.error("Portfolio grid not found.");
      return;
    }

    portfolioContainer.innerHTML =
      '<p class="portfolio-loading">Loading portfolio...</p>';

    try {

      const { data, error } = await db
        .from("projects")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      allProjects = data || [];

      renderCategoryCards(portfolioContainer);

    } catch (error) {

      console.error("Portfolio loading error:", error);

      portfolioContainer.textContent =
        "Unable to load portfolio. Please try again later.";
    }
  }

  /* =====================================================
     15. ONE CARD PER CATEGORY
  ===================================================== */

  function renderCategoryCards(container) {

    container.replaceChildren();

    const existingCards = new Map();

    // Preserve existing category card designs and IDs.
    $$(".portfolio-item", container).forEach(card => {
      const category = card.dataset.category;

      if (category && !existingCards.has(category)) {
        existingCards.set(category, card);
      }
    });

    const grouped = {};

    allProjects.forEach(project => {

      const category = project.category;

      if (!category || !categories[category]) return;

      if (!grouped[category]) {
        grouped[category] = [];
      }

      if (project.media_type === "image" && project.file_url) {
        grouped[category].push(project);
      }
    });

    Object.keys(categories).forEach(category => {

      const images = grouped[category] || [];

      if (!images.length) return;

      let card = existingCards.get(category);

      if (!card) {

        card = document.createElement("article");
        card.className = "portfolio-item";
        card.dataset.category = category;

        const image = document.createElement("img");
        image.alt = categories[category];
        image.loading = "lazy";

        const info = document.createElement("div");
        info.className = "portfolio-info";

        const heading = document.createElement("h3");
        heading.textContent = categories[category];

        const count = document.createElement("p");
        count.className = "portfolio-count";

        info.append(heading, count);
        card.append(image, info);

        container.appendChild(card);

      } else {

        // Remove duplicate cards of the same category.
        $$(".portfolio-item", container)
          .filter(item =>
            item !== card &&
            item.dataset.category === category
          )
          .forEach(item => item.remove());

      }

      // First image is the category cover.
      const cover = $("img", card);

      if (cover) {
        cover.src = images[0].file_url;
        cover.alt = categories[category];
      }

      const countElement = $(".portfolio-count", card);

      if (countElement) {
        countElement.textContent =
          `${images.length} Projects`;
      }

      card.dataset.imageCount = images.length;

      card.hidden = false;
      card.classList.remove("hide");
    });

    // Hide empty category cards.
    $$(".portfolio-item", container).forEach(card => {

      const hasImages = (grouped[card.dataset.category] || []).length > 0;

      card.hidden = !hasImages;

    });

    // Bind category click once.
    bindPortfolioCards();
  }

  /* =====================================================
     16. CATEGORY CARD CLICK
  ===================================================== */

  function bindPortfolioCards() {

    $$(".portfolio-item").forEach(card => {

      if (card.dataset.galleryBound === "true") return;

      card.dataset.galleryBound = "true";

      card.addEventListener("click", event => {

        if (event.target.closest("a, button")) return;

        openGallery(card.dataset.category);

      });
    });
  }

  /* =====================================================
     17. WHATSAPP CONTACT FORM
  ===================================================== */

  const projectForm = $("#projectForm");

  if (projectForm) {

    projectForm.addEventListener("submit", event => {

      event.preventDefault();

      if (!projectForm.reportValidity()) return;

      const value = id =>
        $(id, projectForm)?.value.trim() || "";

      const name = value("#clientName");
      const service = value("#serviceType");
      const details = value("#projectDetails");
      const budget = value("#budget") || "Not specified";
      const deadline = value("#deadline") || "Not specified";

      const message = `
Hello Sharafat Abbas!

Name: ${name}
Service: ${service}
Details: ${details}
Budget: ${budget}
Deadline: ${deadline}
`;

      window.open(
        "https://wa.me/923484228802?text=" +
        encodeURIComponent(message),
        "_blank"
      );
    });
  }

  /* =====================================================
     18. HERO TILT EFFECT
  ===================================================== */

  const heroVisual = $(".hero-visual");

  if (
    heroVisual &&
    matchMedia("(pointer:fine)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {

    heroVisual.addEventListener("mousemove", event => {

      const rect = heroVisual.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      heroVisual.style.transform =
        `perspective(800px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });

    heroVisual.addEventListener("mouseleave", () => {
      heroVisual.style.transform = "";
    });
  }

  /* =====================================================
     19. START PORTFOLIO
  ===================================================== */

  loadPortfolio();

  /* =====================================================
     20. REALTIME SUPABASE UPDATES
  ===================================================== */

  db.channel("portfolio-live-updates")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "projects"
      },
      () => {
        loadPortfolio();
      }
    )
    .subscribe();

  console.log(
    "Sharafat Abbas Portfolio Loaded Successfully!"
  );

});
