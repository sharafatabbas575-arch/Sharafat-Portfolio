
/* =====================================================
   SHARAFAT ABBAS | PORTFOLIO JAVASCRIPT
   Supabase + Dynamic Portfolio + Gallery
===================================================== */

document.addEventListener("DOMContentLoaded", async () => {

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 1. SUPABASE CONNECTION
  const SUPABASE_URL = "https://qdhowqjuebbftgdbzjdj.supabase.co";
  const SUPABASE_KEY = "sb_publishable_6Gqd_7yUkkhmU7VqG9bqcQ_FbJNPpAs";

  let db;

  try {
    const { createClient } = await import(
      "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
    );

    db = createClient(SUPABASE_URL, SUPABASE_KEY);

  } catch (error) {
    console.error("Supabase initialization failed:", error);
  }

  // 2. MOBILE NAVIGATION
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

    document.addEventListener("click", event => {
      if (
        !navMenu.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) closeMenu();
    });
  }

  // 3. SMOOTH SCROLL
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const selector = link.getAttribute("href");
      if (!selector || selector === "#") return;

      const target = $(selector);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      history.replaceState(null, "", selector);
    });
  });

  // 4. CURRENT YEAR
  const year = $("#currentYear");
  if (year) year.textContent = new Date().getFullYear();

  // 5. NAVBAR EFFECT
  const navbar = $(".navbar");
  const navLinks = $$(".nav-menu a[href^='#']");
  const sections = $$("main section[id]");

  function updateNavbar() {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 30);
    }
  }

  window.addEventListener("scroll", updateNavbar, {
    passive: true
  });

  updateNavbar();

  // 6. ACTIVE NAVBAR SECTION
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (!visible.length) return;

      const id = visible[0].target.id;

      navLinks.forEach(link => {
        const active = link.getAttribute("href") === `#${id}`;

        link.classList.toggle("active", active);

        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });

    }, {
      threshold: 0.15,
      rootMargin: "-85px 0px -45% 0px"
    });

    sections.forEach(section => navObserver.observe(section));
  }

  // 7. SCROLL REVEAL ANIMATION
  const revealElements = $$(".reveal");

  if ("IntersectionObserver" in window) {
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
    revealElements.forEach(element => element.classList.add("show"));
  }

  // 8. PORTFOLIO CATEGORY NAMES
  const categoryNames = {
    logo: "Logo Design",
    graphic: "Graphic Design",
    thumbnail: "YouTube Thumbnails",
    photo: "Photo Editing",
    tile: "Ceramic Tile Design",
    document: "Documents",
    other: "Other Projects"
  };

  const portfolioGrid = $("#portfolioGrid");

  let projects = [];
  let activeImages = [];
  let activeIndex = 0;

  // 9. CREATE GALLERY OVERLAY
  let galleryRoot = $("#portfolioGallery");

  if (!galleryRoot) {
    galleryRoot = document.createElement("div");
    galleryRoot.id = "portfolioGallery";
    document.body.appendChild(galleryRoot);
  }

  galleryRoot.innerHTML = `
    <section class="gallery-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="galleryHeading">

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
        No published images found in this category.
      </p>
    </section>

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

  const galleryGrid = $(".gallery-grid", galleryRoot);
  const galleryHeading = $("#galleryHeading", galleryRoot);
  const galleryEmpty = $(".gallery-empty", galleryRoot);

  const viewer = $(".gallery-viewer", galleryRoot);
  const viewerImage = $(".viewer-image", galleryRoot);
  const viewerCaption = $(".viewer-caption", galleryRoot);
  const viewerCount = $(".viewer-count", galleryRoot);

  // 10. OPEN GALLERY
  function openGallery(category) {

    const categoryProjects = projects.filter(project =>
      project.category === category &&
      project.media_type === "image" &&
      project.file_url
    );

    activeImages = categoryProjects.map(project => ({
      src: project.file_url,
      alt: project.title,
      caption: project.title
    }));

    galleryHeading.textContent =
      categoryNames[category] || "Portfolio Gallery";

    galleryGrid.replaceChildren();

    activeImages.forEach((image, index) => {

      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "gallery-tile";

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

  // 11. CLOSE GALLERY
  function closeGallery() {

    galleryRoot.classList.remove("is-open");
    galleryRoot.setAttribute("aria-hidden", "true");

    viewer.classList.remove("is-open");
    viewer.setAttribute("aria-hidden", "true");

    viewerImage.removeAttribute("src");

    document.body.classList.remove("gallery-open");
    document.body.style.overflow = "";
  }

  // 12. IMAGE VIEWER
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

  function moveViewer(direction) {
    if (activeImages.length > 1) {
      showViewer(activeIndex + direction);
    }
  }

  // 13. GALLERY BUTTONS
  $(".gallery-close", galleryRoot)
    .addEventListener("click", closeGallery);

  $(".viewer-close", galleryRoot)
    .addEventListener("click", hideViewer);

  $(".viewer-prev", galleryRoot)
    .addEventListener("click", () => moveViewer(-1));

  $(".viewer-next", galleryRoot)
    .addEventListener("click", () => moveViewer(1));

  // 14. KEYBOARD SUPPORT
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

  // 15. MOBILE SWIPE
  let touchStartX = 0;

  viewer.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  viewer.addEventListener("touchend", event => {
    const delta =
      event.changedTouches[0].screenX - touchStartX;

    if (Math.abs(delta) > 45) {
      moveViewer(delta < 0 ? 1 : -1);
    }
  }, { passive: true });

  // 16. CREATE PORTFOLIO CARD FROM DATABASE
  function createProjectCard(project) {

    const card = document.createElement("article");
    card.className = "portfolio-item reveal";
    card.dataset.category = project.category;

    const placeholder = document.createElement("div");
    placeholder.className = "portfolio-placeholder";

    if (project.media_type === "image" && project.file_url) {

      const img = document.createElement("img");
      img.src = project.file_url;
      img.alt = project.title;
      img.loading = "lazy";

      img.onerror = () => {
        img.alt = "Image could not be loaded";
      };

      placeholder.appendChild(img);

    } else {

      placeholder.textContent =
        project.media_type === "pdf" ? "PDF" : "FILE";
    }

    const info = document.createElement("div");
    info.className = "portfolio-info";

    const title = document.createElement("h3");
    title.textContent = project.title;

    const description = document.createElement("p");
    description.textContent =
      project.description ||
      categoryNames[project.category] ||
      "Portfolio Project";

    info.append(title, description);
    card.append(placeholder, info);

    card.addEventListener("click", event => {
      if (event.target.closest("a, button")) return;
      openGallery(project.category);
    });

    return card;
  }

  // 17. LOAD PROJECTS FROM SUPABASE
  async function loadPortfolio() {

    if (!db || !portfolioGrid) {
      console.error("Supabase or portfolio grid unavailable.");
      return;
    }

    try {

      const { data, error } = await db
        .from("projects")
        .select("id,title,category,description,file_url,media_type,is_published,created_at")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      projects = data || [];

      // Remove old static cards and display database projects
      portfolioGrid.replaceChildren();

      if (!projects.length) {
        const empty = document.createElement("p");
        empty.className = "portfolio-empty";
        empty.textContent = "Portfolio projects will appear here soon.";
        portfolioGrid.appendChild(empty);
        return;
      }

      projects.forEach(project => {
        portfolioGrid.appendChild(createProjectCard(project));
      });

      // Reveal dynamically generated cards
      portfolioGrid.querySelectorAll(".reveal").forEach(card => {
        card.classList.add("show");
      });

      applyFilter("all");

      console.log("Supabase portfolio loaded:", projects.length);

    } catch (error) {

      console.error("Portfolio loading failed:", error);

    }
  }

  // 18. PORTFOLIO FILTERS
  const filterButtons = $$(".filter-btn");

  function applyFilter(filter) {

    $$(".portfolio-item", portfolioGrid).forEach(card => {

      const matches =
        filter === "all" ||
        card.dataset.category === filter;

      card.hidden = !matches;
      card.classList.toggle("hide", !matches);
    });
  }

  filterButtons.forEach(button => {

    button.addEventListener("click", () => {

      const filter = button.dataset.filter || "all";

      filterButtons.forEach(item => {
        item.classList.toggle("active", item === button);
      });

      applyFilter(filter);
    });
  });

  // Load Supabase projects
  await loadPortfolio();

  // 19. WHATSAPP CONTACT FORM
  const projectForm = $("#projectForm");

  if (projectForm) {

    projectForm.addEventListener("submit", event => {

      event.preventDefault();

      if (!projectForm.reportValidity()) return;

      const getValue = selector =>
        $(selector, projectForm)?.value.trim() || "";

      const name = getValue("#clientName");
      const service = getValue("#serviceType");
      const details = getValue("#projectDetails");
      const budget = getValue("#budget") || "Not specified";
      const deadline = getValue("#deadline") || "Not specified";

      const message = [
        "Hello Sharafat Abbas!",
        "",
        "I want to discuss a new project.",
        "",
        `Name: ${name}`,
        `Service: ${service}`,
        `Project Details: ${details}`,
        `Budget: ${budget}`,
        `Deadline: ${deadline}`,
        "",
        "Please contact me. Thank you!"
      ].join("\n");

      window.open(
        "https://wa.me/923484228802?text=" +
        encodeURIComponent(message),
        "_blank",
        "noopener,noreferrer"
      );
    });
  }

  // 20. HERO TILT EFFECT
  const heroVisual = $(".hero-visual");

  if (
    heroVisual &&
    window.matchMedia("(pointer:fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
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

  console.log("Sharafat Abbas portfolio initialized successfully.");

});
