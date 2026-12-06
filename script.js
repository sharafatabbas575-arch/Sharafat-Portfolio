
/* =====================================================
   SHARAFAT ABBAS | PORTFOLIO WEBSITE
   HTML CONNECTED + SUPABASE DYNAMIC GALLERIES
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 1. SUPABASE */

  const SUPABASE_URL =
    "https://qdhowqjuebbftgdbzjdj.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_6Gqd_7yUkkhmU7VqG9bqcQ_FbJNPpAs";

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  let allProjects = [];
  let activeImages = [];
  let activeIndex = 0;

  const categories = {
    logo: "Logo Design",
    graphic: "Graphic Design",
    thumbnail: "YouTube Thumbnails",
    photo: "Photo Editing",
    tile: "Ceramic Tile Design"
  };

  /* 2. NORMALIZE DATABASE CATEGORIES */

  function normalizeCategory(value) {

    const v = String(value || "")
      .toLowerCase()
      .trim()
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ");

    const aliases = {
      "logo": "logo",
      "logos": "logo",
      "logo design": "logo",
      "logo designing": "logo",

      "graphic": "graphic",
      "graphics": "graphic",
      "graphic design": "graphic",
      "graphic designing": "graphic",

      "thumbnail": "thumbnail",
      "thumbnails": "thumbnail",
      "youtube thumbnail": "thumbnail",
      "youtube thumbnails": "thumbnail",
      "thumbnail design": "thumbnail",

      "photo": "photo",
      "photo editing": "photo",
      "photo edit": "photo",

      "tile": "tile",
      "tile design": "tile",
      "ceramic tile": "tile",
      "ceramic tile design": "tile",
      "ceramic tile designing": "tile"
    };

    return aliases[v] || v;
  }

  /* 3. MOBILE NAVIGATION */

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

  /* 4. CURRENT YEAR */

  const year = $("#currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  /* 5. NAVBAR SCROLL */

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

  /* 6. SCROLL REVEAL */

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
      threshold: 0.05,
      rootMargin: "0px 0px 50px 0px"
    });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {

    revealElements.forEach(element => {
      element.classList.add("show");
    });
  }

  /* 7. ACTIVE NAVBAR LINKS */

  const navLinks = $$(".nav-menu a, #navMenu a");
  const sections = $$("section[id]");

  function setActiveLink(id) {

    navLinks.forEach(link => {

      const active = link.getAttribute("href") === "#" + id;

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
        .sort((a, b) =>
          b.intersectionRatio - a.intersectionRatio
        );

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

  /* 8. PORTFOLIO HTML ELEMENTS */

  const portfolioGrid = $("#portfolioGrid");

  const filterButtons = $$(".filter-btn");

  const portfolioCards = $$(".portfolio-item", portfolioGrid);

  /* 9. FILTER BUTTONS */

  filterButtons.forEach(button => {

    button.addEventListener("click", () => {

      filterButtons.forEach(btn => {
        btn.classList.toggle("active", btn === button);
      });

      const filter = button.dataset.filter || "all";

      $$(".portfolio-item", portfolioGrid).forEach(card => {

        const match =
          filter === "all" ||
          normalizeCategory(card.dataset.category) === filter;

        card.hidden = !match;
        card.classList.toggle("hide", !match);
      });

    });
  });

  /* 10. CREATE GALLERY */

  const galleryRoot = document.createElement("div");

  galleryRoot.id = "portfolioGallery";

  galleryRoot.innerHTML = `
    <div class="gallery-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="galleryHeading">

      <header class="gallery-topbar">

        <div>
          <p class="gallery-kicker">SELECTED WORK</p>

          <h2 id="galleryHeading">Portfolio Gallery</h2>

          <p class="gallery-subtitle">
            Explore creative projects
          </p>
        </div>

        <button class="gallery-close"
          type="button"
          aria-label="Close gallery">
          &times;
        </button>

      </header>

      <div class="gallery-grid"></div>

      <p class="gallery-empty" hidden>
        No images available in this category yet.
      </p>

    </div>

    <div class="gallery-viewer" aria-hidden="true">

      <button class="viewer-close" type="button">
        &times;
      </button>

      <button class="viewer-prev" type="button">
        &#10094;
      </button>

      <figure class="viewer-figure">

        <img class="viewer-image" src="" alt="">

        <figcaption class="viewer-caption"></figcaption>

      </figure>

      <button class="viewer-next" type="button">
        &#10095;
      </button>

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

  /* 11. OPEN CATEGORY GALLERY */

  function openGallery(category) {

    const normalized = normalizeCategory(category);

    const categoryProjects = allProjects.filter(project => {

      return (
        normalizeCategory(project.category) === normalized &&
        project.media_type === "image" &&
        project.file_url
      );
    });

    const publishedProjects = categoryProjects.filter(
      project => project.is_published === true
    );

    galleryHeading.textContent =
      categories[normalized] || "Portfolio Gallery";

    activeImages = publishedProjects.map(project => ({
      src: project.file_url,
      alt: project.title || "Portfolio image",
      caption: project.title || "Portfolio Project"
    }));

    /*
      If no Supabase project exists in this category,
      use the static HTML cover image as a fallback.
    */

    if (activeImages.length === 0) {

      const card = portfolioCards.find(item =>
        normalizeCategory(item.dataset.category) === normalized
      );

      const staticImage = card ? $("img", card) : null;

      if (staticImage && staticImage.src) {

        activeImages.push({
          src: staticImage.src,
          alt: staticImage.alt || "Portfolio image",
          caption:
            $(".portfolio-info h3", card)?.textContent ||
            "Portfolio Project"
        });
      }
    }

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
    document.body.style.overflow = "hidden";
  }

  /* 12. CLOSE GALLERY */

  function closeGallery() {

    galleryRoot.classList.remove("is-open");

    galleryRoot.setAttribute("aria-hidden", "true");

    hideViewer();

    document.body.classList.remove("gallery-open");
    document.body.style.overflow = "";
  }

  $(".gallery-close", galleryRoot).addEventListener(
    "click",
    closeGallery
  );

  /* 13. FULLSCREEN IMAGE VIEWER */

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
    "click",
    hideViewer
  );

  $(".viewer-prev", galleryRoot).addEventListener(
    "click",
    () => moveViewer(-1)
  );

  $(".viewer-next", galleryRoot).addEventListener(
    "click",
    () => moveViewer(1)
  );

  /* 14. KEYBOARD CONTROLS */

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

  /* 15. MOBILE IMAGE SWIPE */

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

  /* 16. UPDATE EXISTING HTML CATEGORY CARDS */

  function renderCategoryCards() {

    if (!portfolioGrid) return;

    portfolioCards.forEach(card => {

      const category = normalizeCategory(card.dataset.category);

      const projects = allProjects.filter(project => {

        return (
          normalizeCategory(project.category) === category &&
          project.media_type === "image" &&
          project.file_url
        );

      });

      const published = projects.filter(
        project => project.is_published === true
      );

      /*
        IMPORTANT:
        Update the existing HTML card.
        Never create one card for every uploaded image.
      */

      const placeholder = $(".portfolio-placeholder", card);

      if (!placeholder) return;

      const firstProject = published[0];

      if (firstProject) {

        let cover = $("img", placeholder);

        if (!cover) {

          cover = document.createElement("img");

          placeholder.replaceChildren(cover);
        }

        cover.src = firstProject.file_url;
        cover.alt = firstProject.title || categories[category];
        cover.loading = "lazy";

      } else {

        // Keep the original HTML placeholder if no DB image exists.
        const existingImage = $("img", placeholder);

        if (existingImage) {
          // Preserve the existing static cover.
        }
      }

      /*
        Add project count without creating duplicate elements.
      */

      let count = $(".portfolio-count", card);

      if (!count) {

        count = document.createElement("span");

        count.className = "portfolio-count";

        const info = $(".portfolio-info", card);

        if (info) {
          info.appendChild(count);
        }
      }

      if (count) {
        count.textContent =
          published.length > 0
            ? `${published.length} Projects`
            : "";
      }

      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label",
        `Open ${categories[category] || category} gallery`
      );

    });
  }

  /* 17. CONNECT HTML CARDS TO THEIR GALLERIES */

  portfolioCards.forEach(card => {

    function handleOpen(event) {

      if (event.type === "keydown") {

        if (event.key !== "Enter" && event.key !== " ") return;

        event.preventDefault();
      }

      if (event.target.closest("a, button")) return;

      openGallery(card.dataset.category);
    }

    card.addEventListener("click", handleOpen);

    card.addEventListener("keydown", handleOpen);

  });

  /* 18. LOAD PROJECTS FROM SUPABASE */

  async function loadPortfolio() {

    if (!portfolioGrid) {
      console.error("HTML portfolioGrid not found.");
      return;
    }

    try {

      const { data, error } = await db
        .from("projects")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      allProjects = data || [];

      renderCategoryCards();

      console.log(
        "Portfolio projects loaded:",
        allProjects.length
      );

    } catch (error) {

      console.error("Supabase Portfolio Error:", error);

    }
  }

  /* 19. WHATSAPP CONTACT FORM */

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

  /* 20. HERO TILT EFFECT */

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

  /* 21. REALTIME SUPABASE UPDATES */

  let refreshTimer;

  db.channel("portfolio-live-updates")

    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "projects"
      },
      () => {

        clearTimeout(refreshTimer);

        refreshTimer = setTimeout(() => {
          loadPortfolio();
        }, 400);

      }
    )

    .subscribe();

  /* 22. START */

  loadPortfolio();

  console.log(
    "Sharafat Abbas Portfolio Connected Successfully!"
  );

});
