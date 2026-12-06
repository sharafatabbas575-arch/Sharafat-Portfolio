
/* =====================================================
   SHARAFAT ABBAS | COMPLETE PORTFOLIO JAVASCRIPT
   SUPABASE + DYNAMIC CATEGORY GALLERIES
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 1. SUPABASE CONFIGURATION */

  const SUPABASE_URL =
    "https://qdhowqjuebbftgdbzjdj.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_6Gqd_7yUkkhmU7VqG9bqcQ_FbJNPpAs";

  if (!window.supabase) {
    console.error("Supabase library not loaded.");
    return;
  }

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  const TABLE = "projects";
  const BUCKET = "portfolio-assets";

  /* 2. CATEGORY CONFIGURATION */

  const categories = {
    logo: "Logo Design",
    graphic: "Graphic Design",
    thumbnail: "YouTube Thumbnails",
    photo: "Photo Editing",
    tile: "Ceramic Tile Design"
  };

  let allProjects = [];
  let activeImages = [];
  let activeIndex = 0;

  /* 3. HTML ELEMENTS */

  const portfolioGrid = $("#portfolioGrid");
  const filterButtons = $$(".filter-btn");

  const menuToggle = $("#menuToggle");
  const navMenu = $("#navMenu");
  const navbar = $(".navbar");

  /* 4. CATEGORY NORMALIZATION */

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

  /* 5. MOBILE NAVIGATION */

  function closeMenu() {

    if (!navMenu || !menuToggle) return;

    navMenu.classList.remove("open", "active");
    menuToggle.classList.remove("active");

    menuToggle.setAttribute(
      "aria-expanded", "false"
    );
  }

  if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", () => {

      const open = !navMenu.classList.contains("open");

      navMenu.classList.toggle("open", open);
      navMenu.classList.toggle("active", open);

      menuToggle.classList.toggle("active", open);

      menuToggle.setAttribute(
        "aria-expanded", String(open)
      );

    });

    $$("a", navMenu).forEach(link => {
      link.addEventListener("click", closeMenu);
    });
  }

  /* 6. CURRENT YEAR */

  const year = $("#currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  /* 7. NAVBAR SCROLL */

  function updateNavbar() {

    if (navbar) {
      navbar.classList.toggle(
        "scrolled",
        window.scrollY > 30
      );
    }
  }

  window.addEventListener(
    "scroll",
    updateNavbar,
    { passive: true }
  );

  updateNavbar();

  /* 8. SCROLL REVEAL */

  const revealElements = $$(".reveal");

  if ("IntersectionObserver" in window) {

    document.documentElement.classList.add(
      "reveal-enabled"
    );

    const observer = new IntersectionObserver(
      entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add("show");

            observer.unobserve(entry.target);
          }

        });

      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px 50px 0px"
      }
    );

    revealElements.forEach(el => {
      observer.observe(el);
    });

  } else {

    revealElements.forEach(el => {
      el.classList.add("show");
    });
  }

  /* 9. ACTIVE NAVIGATION LINKS */

  const navLinks = $$(".nav-menu a");
  const sections = $$("section[id]");

  function setActiveLink(id) {

    navLinks.forEach(link => {

      const active =
        link.getAttribute("href") === "#" + id;

      link.classList.toggle("active", active);

      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(
      entries => {

        const visible = entries
          .filter(e => e.isIntersecting)
          .sort(
            (a, b) =>
              b.intersectionRatio - a.intersectionRatio
          );

        if (visible.length) {
          setActiveLink(visible[0].target.id);
        }

      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: [0, 0.2, 0.5, 1]
      }
    );

    sections.forEach(section => {
      sectionObserver.observe(section);
    });
  }

  /* 10. PORTFOLIO FILTERS */

  function filterPortfolio(filter) {

    if (!portfolioGrid) return;

    filterButtons.forEach(button => {

      button.classList.toggle(
        "active",
        button.dataset.filter === filter
      );

    });

    $$(".portfolio-item", portfolioGrid).forEach(card => {

      const category = normalizeCategory(
        card.dataset.category
      );

      const match =
        filter === "all" || category === filter;

      card.hidden = !match;
      card.classList.toggle("hide", !match);

    });
  }

  filterButtons.forEach(button => {

    button.addEventListener("click", () => {

      filterPortfolio(
        button.dataset.filter || "all"
      );

    });

  });


/* 11. CREATE HIDDEN FULLSCREEN GALLERY */

const galleryRoot = document.createElement("div");

galleryRoot.id = "portfolioGallery";
galleryRoot.className = "portfolio-gallery";
galleryRoot.setAttribute("aria-hidden", "true");

galleryRoot.innerHTML = `
  <div class="gallery-panel"
    role="dialog"
    aria-modal="true"
    aria-labelledby="galleryHeading">

    <header class="gallery-topbar">
      <div>
        <p class="gallery-kicker">SELECTED WORK</p>
        <h2 id="galleryHeading">Portfolio Gallery</h2>
        <p class="gallery-subtitle">Explore creative projects</p>
      </div>

      <button class="gallery-close" type="button"
        aria-label="Close gallery">&times;</button>
    </header>

    <div class="gallery-grid"></div>

    <p class="gallery-empty" hidden>
      No published images available in this category yet.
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

/* GALLERY CSS FIX */

const galleryStyle = document.createElement("style");

galleryStyle.textContent = `

#portfolioGallery {
  position: fixed !important;
  inset: 0 !important;
  z-index: 999999 !important;
  display: none !important;
  overflow-y: auto !important;
  width: 100% !important;
  height: 100% !important;
  background: rgba(20,18,14,.97) !important;
  padding: 25px !important;
  box-sizing: border-box !important;
  align-items: flex-start !important;
  justify-content: center !important;
}

#portfolioGallery.is-open {
  display: flex !important;
}

#portfolioGallery .gallery-panel {
  width: 100%;
  max-width: 1150px;
  min-height: 200px;
  margin: auto;
  padding: 25px;
  background: #fbf8f0;
  border-radius: 18px;
  box-sizing: border-box;
}

#portfolioGallery .gallery-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

#portfolioGallery .gallery-close,
#portfolioGallery .viewer-close {
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 50%;
  background: #29251e;
  color: white;
  font-size: 28px;
  cursor: pointer;
}

#portfolioGallery .gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(180px,1fr));
  gap: 18px;
}

#portfolioGallery .gallery-tile {
  border: none;
  padding: 0;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  text-align: left;
}

#portfolioGallery .gallery-tile img {
  display: block;
  width: 100%;
  height: 210px;
  object-fit: cover;
}

#portfolioGallery .gallery-tile span {
  display: block;
  padding: 12px;
  color: #29251e;
}

#portfolioGallery .gallery-empty {
  padding: 25px;
  text-align: center;
}

#portfolioGallery .gallery-viewer {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 1000000;
  background: rgba(0,0,0,.97);
  align-items: center;
  justify-content: center;
  padding: 60px 55px;
}

#portfolioGallery .gallery-viewer.is-open {
  display: flex;
}

#portfolioGallery .viewer-figure {
  margin: 0;
  text-align: center;
  max-width: 90%;
  max-height: 85vh;
}

#portfolioGallery .viewer-image {
  display: block;
  max-width: 100%;
  max-height: 75vh;
  object-fit: contain;
  margin: auto;
}

#portfolioGallery .viewer-caption {
  color: white;
  padding: 12px;
}

#portfolioGallery .viewer-close {
  position: absolute;
  top: 15px;
  right: 15px;
}

#portfolioGallery .viewer-prev,
#portfolioGallery .viewer-next {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: #c6a45c;
  color: #211d16;
  border-radius: 50%;
  width: 42px;
  height: 42px;
  font-size: 20px;
  cursor: pointer;
}

#portfolioGallery .viewer-prev {
  left: 10px;
}

#portfolioGallery .viewer-next {
  right: 10px;
}

#portfolioGallery .viewer-count {
  position: absolute;
  bottom: 15px;
  color: white;
}

body.gallery-open {
  overflow: hidden !important;
}

@media(max-width:600px) {
  #portfolioGallery {
    padding: 12px !important;
  }

  #portfolioGallery .gallery-panel {
    padding: 15px;
  }

  #portfolioGallery .gallery-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
    gap: 10px;
  }

  #portfolioGallery .gallery-tile img {
    height: 145px;
  }

  #portfolioGallery .gallery-viewer {
    padding: 55px 35px;
  }
}

`;

document.head.appendChild(galleryStyle);

const galleryGrid = $(".gallery-grid", galleryRoot);
const galleryHeading = $("#galleryHeading", galleryRoot);
const galleryEmpty = $(".gallery-empty", galleryRoot);

const viewer = $(".gallery-viewer", galleryRoot);
const viewerImage = $(".viewer-image", galleryRoot);
const viewerCaption = $(".viewer-caption", galleryRoot);
const viewerCount = $(".viewer-count", galleryRoot);


  const galleryGrid = $(".gallery-grid", galleryRoot);
  const galleryHeading = $("#galleryHeading", galleryRoot);
  const galleryEmpty = $(".gallery-empty", galleryRoot);

  const viewer = $(".gallery-viewer", galleryRoot);
  const viewerImage = $(".viewer-image", galleryRoot);
  const viewerCaption = $(".viewer-caption", galleryRoot);
  const viewerCount = $(".viewer-count", galleryRoot);

  /* 12. OPEN GALLERY */

  function openGallery(category) {

    const normalized = normalizeCategory(category);

    activeImages = allProjects

      .filter(project => {

        return (
          normalizeCategory(project.category) === normalized &&
          project.media_type === "image" &&
          project.file_url
        );

      })

      .map(project => ({

        src: project.file_url,
        alt: project.title || "Portfolio image",
        caption: project.title || categories[normalized]

      }));

    galleryHeading.textContent =
      categories[normalized] || "Portfolio Gallery";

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

    document.body.style.overflow = "hidden";
  }

  /* 13. CLOSE GALLERY */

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

  /* 14. IMAGE VIEWER */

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

  /* 15. KEYBOARD CONTROLS */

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

  /* 16. MOBILE SWIPE */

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

  /* 17. CREATE ONE CARD PER CATEGORY */

  function renderPortfolio() {

    if (!portfolioGrid) {
      console.error(
        "Portfolio grid #portfolioGrid not found."
      );
      return;
    }

    portfolioGrid.replaceChildren();

    Object.keys(categories).forEach(category => {

      const projects = allProjects.filter(project => {

        return (
          normalizeCategory(project.category) === category &&
          project.media_type === "image" &&
          project.file_url
        );

      });

      const firstProject = projects[0];

      const card = document.createElement("article");

      card.className = "portfolio-item";
      card.dataset.category = category;

      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");

      card.setAttribute(
        "aria-label",
        `Open ${categories[category]} gallery`
      );

      const placeholder = document.createElement("div");

      placeholder.className = "portfolio-placeholder";

      if (firstProject) {

        const img = document.createElement("img");

        img.src = firstProject.file_url;
        img.alt = firstProject.title || categories[category];
        img.loading = "lazy";

        placeholder.appendChild(img);

      } else {

        const initial = document.createElement("span");

        initial.textContent = category.charAt(0).toUpperCase();

        placeholder.appendChild(initial);
      }

      const info = document.createElement("div");

      info.className = "portfolio-info";

      const heading = document.createElement("h3");

      heading.textContent = categories[category];

      const subtitle = document.createElement("span");

      subtitle.textContent =
        `${projects.length} Projects`;

      info.append(heading, subtitle);

      card.append(placeholder, info);

      function openCard(event) {

        if (event.type === "keydown") {

          if (
            event.key !== "Enter" &&
            event.key !== " "
          ) return;

          event.preventDefault();
        }

        openGallery(category);
      }

      card.addEventListener("click", openCard);
      card.addEventListener("keydown", openCard);

      portfolioGrid.appendChild(card);

    });

    const activeFilter =
      $(".filter-btn.active")?.dataset.filter || "all";

    filterPortfolio(activeFilter);
  }


/* 18. LOAD SUPABASE PROJECTS - FIXED */

async function loadPortfolio() {

  if (!portfolioGrid) return;

  portfolioGrid.innerHTML =
    '<p class="gallery-empty">Loading projects...</p>';

  try {

    // Fetch projects from Supabase
    const { data, error } = await db
      .from(TABLE)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    console.log("SUPABASE RAW DATA:", data);

    allProjects = (data || [])
      .filter(project => {

        // Ignore explicitly unpublished projects
        if (project.is_published === false) return false;

        // Check image URL
        return !!project.file_url;

      })
      .map(project => {

        let imageUrl = String(project.file_url).trim();

        // Convert storage path into public URL
        if (
          imageUrl &&
          !imageUrl.startsWith("http://") &&
          !imageUrl.startsWith("https://")
        ) {
          imageUrl = db.storage
            .from(BUCKET)
            .getPublicUrl(imageUrl).data.publicUrl;
        }

        return {
          ...project,
          file_url: imageUrl,
          media_type: "image"
        };

      });

    console.log("TOTAL PROJECTS:", allProjects.length);

    console.log("PROJECT CATEGORIES:",
      allProjects.map(p => p.category)
    );

    renderPortfolio();

  } catch (error) {

    console.error("PORTFOLIO ERROR:", error);

    portfolioGrid.innerHTML = `
      <p class="gallery-empty">
        Unable to load portfolio.
        Check Supabase connection and database.
      </p>
    `;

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

  /* 20. HERO TILT */

  const heroVisual = $(".hero-visual");

  if (
    heroVisual &&
    matchMedia("(pointer:fine)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {

    heroVisual.addEventListener("mousemove", event => {

      const rect = heroVisual.getBoundingClientRect();

      const x =
        (event.clientX - rect.left) / rect.width - 0.5;

      const y =
        (event.clientY - rect.top) / rect.height - 0.5;

      heroVisual.style.transform =
        `perspective(800px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;

    });

    heroVisual.addEventListener("mouseleave", () => {
      heroVisual.style.transform = "";
    });
  }

  /* 21. REALTIME UPDATES */

  let refreshTimer;

  db.channel("portfolio-live-updates")

    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: TABLE
      },
      () => {

        clearTimeout(refreshTimer);

        refreshTimer = setTimeout(() => {
          loadPortfolio();
        }, 500);

      }
    )

    .subscribe();

  /* 22. INITIALIZE */

  loadPortfolio();

  console.log(
    "SHARAFAT ABBAS PORTFOLIO INITIALIZED"
  );

});
