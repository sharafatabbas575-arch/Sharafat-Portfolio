
/* =========================================================
   SHARAFAT ABBAS | PORTFOLIO JAVASCRIPT
   Gallery Fixed | Responsive | Supabase-ready Portfolio
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  // 1. MOBILE NAVIGATION
  const menuToggle = $("#menuToggle") || $(".menu-toggle");
  const navMenu = $("#navMenu") || $(".nav-menu");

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

  // 2. SMOOTH SCROLLING
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;

      const target = $(href);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });

  // 3. CURRENT YEAR
  const year = $("#currentYear");
  if (year) year.textContent = new Date().getFullYear();

  // 4. NAVBAR ACTIVE HIGHLIGHT
  const navLinks = $$(".nav-menu a, #navMenu a");
  const sections = $$("section[id], header[id]");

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

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length) {
        setActiveLink(visible[0].target.id);
      }
    }, {
      threshold: 0.2,
      rootMargin: "-80px 0px -40% 0px"
    });

    sections.forEach(section => navObserver.observe(section));
  }

  // 5. SCROLL REVEAL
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
      rootMargin: "0px 0px 50px 0px"
    });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(element => element.classList.add("show"));
  }

  // 6. NAVBAR SCROLL EFFECT
  const navbar = $(".navbar");

  function updateNavbar() {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 30);
    }
  }

  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();

  // 7. PORTFOLIO FILTERS
  const filterButtons = $$(".filter-btn");
  const portfolioItems = $$(".portfolio-item");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";

      filterButtons.forEach(btn => {
        btn.classList.toggle("active", btn === button);
      });

      portfolioItems.forEach(item => {
        const matches =
          filter === "all" ||
          item.dataset.category === filter;

        item.hidden = !matches;
        item.classList.toggle("hide", !matches);
        item.classList.toggle("filter-show", matches);
      });
    });
  });

  // 8. PORTFOLIO GALLERY
  const categoryNames = {
    logo: "Logo Design",
    graphic: "Graphic Design",
    thumbnail: "YouTube Thumbnails",
    photo: "Photo Editing",
    tile: "Ceramic Tile Design",
    document: "Documents",
    other: "Other Projects"
  };

  let galleryImages = [];
  let currentIndex = 0;

  const galleryOverlay = document.createElement("div");
  galleryOverlay.className = "portfolio-gallery-overlay";

  galleryOverlay.innerHTML = `
    <div class="portfolio-gallery-panel">
      <div class="portfolio-gallery-header">
        <div>
          <span>SELECTED COLLECTION</span>
          <h2 class="portfolio-gallery-title">Portfolio Gallery</h2>
          <p>Explore my creative work</p>
        </div>
        <button class="gallery-close" aria-label="Close">&times;</button>
      </div>

      <div class="portfolio-gallery-grid"></div>

      <p class="portfolio-gallery-empty" hidden>
        No images available in this category yet.
      </p>
    </div>

    <div class="portfolio-image-viewer">
      <button class="viewer-close" aria-label="Close">&times;</button>
      <button class="viewer-prev" aria-label="Previous">&#10094;</button>
      <figure>
        <img class="viewer-image" src="" alt="">
        <figcaption class="viewer-caption"></figcaption>
      </figure>
      <button class="viewer-next" aria-label="Next">&#10095;</button>
      <span class="viewer-counter"></span>
    </div>
  `;

  document.body.appendChild(galleryOverlay);

  const galleryGrid = $(".portfolio-gallery-grid", galleryOverlay);
  const galleryTitle = $(".portfolio-gallery-title", galleryOverlay);
  const galleryEmpty = $(".portfolio-gallery-empty", galleryOverlay);

  const viewer = $(".portfolio-image-viewer", galleryOverlay);
  const viewerImage = $(".viewer-image", galleryOverlay);
  const viewerCaption = $(".viewer-caption", galleryOverlay);
  const viewerCounter = $(".viewer-counter", galleryOverlay);

  // Collect all images from selected category
  function collectCategoryImages(category) {

    const matchingCards = $$(".portfolio-item").filter(card => {
      return card.dataset.category === category;
    });

    const images = [];

    matchingCards.forEach(card => {
      $$("img", card).forEach(img => {

        const src = img.currentSrc || img.src;

        if (!src || img.hidden || !img.complete && !img.src) return;

        images.push({
          src,
          alt: img.alt || "Portfolio project",
          caption:
            $(".portfolio-info h3", card)?.textContent ||
            $("h3", card)?.textContent ||
            categoryNames[category] ||
            "Portfolio Project"
        });
      });
    });

    return images;
  }

  // Open category gallery
  function openGallery(card) {

    const category = card.dataset.category;

    if (!category) {
      console.warn("Portfolio card has no data-category attribute.");
      return;
    }

    galleryImages = collectCategoryImages(category);

    galleryTitle.textContent =
      categoryNames[category] || category;

    galleryGrid.replaceChildren();

    galleryImages.forEach((image, index) => {

      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "gallery-image-tile";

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

    galleryEmpty.hidden = galleryImages.length > 0;

    galleryOverlay.classList.add("gallery-visible");
    document.body.classList.add("gallery-open");
  }

  // Close gallery
  function closeGallery() {
    galleryOverlay.classList.remove("gallery-visible");
    viewer.classList.remove("viewer-visible");
    viewerImage.removeAttribute("src");
    document.body.classList.remove("gallery-open");
  }

  // Open full image
  function showViewer(index) {

    if (!galleryImages.length) return;

    currentIndex =
      (index + galleryImages.length) % galleryImages.length;

    const image = galleryImages[currentIndex];

    viewerImage.src = image.src;
    viewerImage.alt = image.alt;
    viewerCaption.textContent = image.caption;

    viewerCounter.textContent =
      `${currentIndex + 1} / ${galleryImages.length}`;

    viewer.classList.add("viewer-visible");
  }

  function closeViewer() {
    viewer.classList.remove("viewer-visible");
    viewerImage.removeAttribute("src");
  }

  function moveViewer(direction) {
    if (galleryImages.length > 1) {
      showViewer(currentIndex + direction);
    }
  }

  // IMPORTANT: Click anywhere on a portfolio card
  // except its buttons and links.
  document.addEventListener("click", event => {

    const card = event.target.closest(".portfolio-item");

    if (!card) return;

    if (event.target.closest("a, button")) return;

    openGallery(card);
  });

  $(".gallery-close", galleryOverlay)
    .addEventListener("click", closeGallery);

  $(".viewer-close", galleryOverlay)
    .addEventListener("click", closeViewer);

  $(".viewer-prev", galleryOverlay)
    .addEventListener("click", () => moveViewer(-1));

  $(".viewer-next", galleryOverlay)
    .addEventListener("click", () => moveViewer(1));

  // Click outside viewer image
  viewer.addEventListener("click", event => {
    if (event.target === viewer) closeViewer();
  });

  // Keyboard controls
  document.addEventListener("keydown", event => {

    if (!galleryOverlay.classList.contains("gallery-visible")) return;

    if (event.key === "Escape") {
      if (viewer.classList.contains("viewer-visible")) {
        closeViewer();
      } else {
        closeGallery();
      }
    }

    if (viewer.classList.contains("viewer-visible")) {
      if (event.key === "ArrowRight") moveViewer(1);
      if (event.key === "ArrowLeft") moveViewer(-1);
    }
  });

  // Mobile swipe
  let touchStartX = 0;

  viewer.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  viewer.addEventListener("touchend", event => {
    const delta = event.changedTouches[0].screenX - touchStartX;

    if (Math.abs(delta) > 45) {
      moveViewer(delta < 0 ? 1 : -1);
    }
  }, { passive: true });

  // 9. GALLERY CSS
  const galleryStyle = document.createElement("style");

  galleryStyle.textContent = `
    .portfolio-gallery-overlay {
      position: fixed;
      inset: 0;
      z-index: 99998;
      background: rgba(12,12,15,.96);
      padding: 25px;
      overflow-y: auto;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity .35s ease, visibility .35s ease;
      backdrop-filter: blur(14px);
    }

    .portfolio-gallery-overlay.gallery-visible {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    .portfolio-gallery-panel {
      max-width: 1200px;
      margin: auto;
    }

    .portfolio-gallery-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      margin-bottom: 30px;
      color: white;
    }

    .portfolio-gallery-header span {
      color: #d5ad65;
      letter-spacing: 3px;
      font-size: 11px;
    }

    .portfolio-gallery-header h2 {
      font-size: clamp(24px, 5vw, 38px);
      margin: 8px 0;
      color: #f3dfb2;
    }

    .portfolio-gallery-header p {
      color: #aaa;
    }

    .gallery-close, .viewer-close {
      width: 45px;
      height: 45px;
      border-radius: 50%;
      border: 1px solid #d5ad65;
      background: transparent;
      color: #d5ad65;
      font-size: 30px;
      cursor: pointer;
    }

    .portfolio-gallery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill,minmax(210px,1fr));
      gap: 18px;
    }

    .gallery-image-tile {
      padding: 0;
      border: 1px solid rgba(213,173,101,.2);
      background: #1b1b20;
      border-radius: 12px;
      overflow: hidden;
      cursor: pointer;
      text-align: left;
      transition: .3s ease;
    }

    .gallery-image-tile:hover {
      transform: translateY(-6px);
      border-color: #d5ad65;
      box-shadow: 0 12px 35px #0008;
    }

    .gallery-image-tile img {
      display: block;
      width: 100%;
      height: 210px;
      object-fit: cover;
    }

    .gallery-image-tile span {
      display: block;
      padding: 12px;
      color: #f3dfb2;
      font-size: 13px;
    }

    .portfolio-gallery-empty {
      text-align: center;
      color: #aaa;
      padding: 40px;
    }

    .portfolio-image-viewer {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(0,0,0,.96);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 60px 55px;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: .3s ease;
    }

    .portfolio-image-viewer.viewer-visible {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    .portfolio-image-viewer figure {
      margin: 0;
      text-align: center;
    }

    .viewer-image {
      max-width: 80vw;
      max-height: 75vh;
      object-fit: contain;
      border-radius: 12px;
    }

    .viewer-caption {
      color: #f3dfb2;
      margin-top: 15px;
    }

    .viewer-close {
      position: absolute;
      top: 20px;
      right: 22px;
    }

    .viewer-prev, .viewer-next {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      color: white;
      border: 1px solid #777;
      border-radius: 50%;
      width: 45px;
      height: 45px;
      cursor: pointer;
      font-size: 20px;
    }

    .viewer-prev { left: 15px; }
    .viewer-next { right: 15px; }

    .viewer-counter {
      position: absolute;
      bottom: 18px;
      color: #f3dfb2;
    }

    body.gallery-open {
      overflow: hidden;
    }

    @media(max-width:600px) {
      .portfolio-gallery-overlay { padding: 18px 12px; }
      .portfolio-gallery-grid {
        grid-template-columns: repeat(2,minmax(0,1fr));
        gap: 10px;
      }
      .gallery-image-tile img { height: 145px; }
      .portfolio-image-viewer { padding: 50px 10px; }
      .viewer-image { max-width: 88vw; max-height: 68vh; }
      .viewer-prev { left: 3px; }
      .viewer-next { right: 3px; }
    }
  `;

  document.head.appendChild(galleryStyle);

  // 10. WHATSAPP CONTACT FORM
  const projectForm = $("#projectForm");

  if (projectForm) {
    projectForm.addEventListener("submit", event => {
      event.preventDefault();

      const name = $("#clientName")?.value.trim();
      const service = $("#serviceType")?.value;
      const details = $("#projectDetails")?.value.trim();
      const budget = $("#budget")?.value;
      const deadline = $("#deadline")?.value.trim();

      const note = $(".form-note", projectForm);

      if (!name || !service || !details) {
        if (note) note.textContent =
          "Please fill in all required fields.";
        return;
      }

      const message = `
Hello Sharafat Abbas!

I want to discuss a new project.

Name: ${name}
Service: ${service}
Project Details: ${details}
Budget: ${budget || "Not specified"}
Deadline: ${deadline || "Not specified"}

Please contact me. Thank you!
      `;

      const url =
        "https://wa.me/923484228802?text=" +
        encodeURIComponent(message);

      if (note) note.textContent = "Opening WhatsApp...";

      window.open(url, "_blank");
    });
  }

  // 11. HERO TILT EFFECT
  const heroVisual = $(".hero-visual");

  if (
    heroVisual &&
    window.matchMedia("(pointer:fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    heroVisual.addEventListener("mousemove", event => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;

      heroVisual.style.transform =
        `perspective(800px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    });

    heroVisual.addEventListener("mouseleave", () => {
      heroVisual.style.transform = "";
    });
  }

  console.log("Sharafat Abbas Portfolio Loaded Successfully!");

});
