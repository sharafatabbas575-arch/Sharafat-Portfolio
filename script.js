
/* =========================================================
   SHARAFAT ABBAS | PORTFOLIO JAVASCRIPT
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // 1. MOBILE NAVIGATION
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
      const isOpen = navMenu.classList.toggle("open");
      navMenu.classList.toggle("active", isOpen);
      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    $$("a", navMenu).forEach(link =>
      link.addEventListener("click", closeMenu)
    );
  }

  // 2. SMOOTH SCROLL

// 4. SAFE SCROLL REVEAL ANIMATION

const revealElements = document.querySelectorAll(".reveal");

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


  // 3. CURRENT YEAR
  const currentYear = $("#currentYear");
  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  // 4. NAVBAR SCROLL EFFECT
  const navbar = $(".navbar");

  function updateNavbar() {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 30);
    }
  }

  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();

  // 5. REVEAL ANIMATIONS
  const revealElements = $$(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("show"));
  }

  // 6. PORTFOLIO FILTERS
  const filterButtons = $$(".filter-btn");
  const portfolioItems = $$(".portfolio-item");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";

      filterButtons.forEach(item => {
        item.classList.toggle("active", item === button);
      });

      portfolioItems.forEach(item => {
        const matches =
          filter === "all" ||
          item.dataset.category === filter;

        item.classList.toggle("hide", !matches);
        item.hidden = !matches;
      });
    });
  });

  // 7. PORTFOLIO GALLERY
  const galleryRoot = $("#portfolioGallery");

  const categoryNames = {
    logo: "Logo Design",
    graphic: "Graphic Design",
    thumbnail: "YouTube Thumbnails",
    photo: "Photo Editing",
    tile: "Ceramic Tile Design"
  };

  let activeImages = [];
  let activeIndex = 0;

  if (galleryRoot) {
    galleryRoot.innerHTML = `
      <section class="gallery-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="galleryHeading">

        <header class="gallery-topbar">
          <div>
            <p class="gallery-kicker">SELECTED WORK</p>
            <h2 id="galleryHeading">Portfolio Gallery</h2>
            <p class="gallery-subtitle">
              Explore the projects in this category
            </p>
          </div>

          <button class="gallery-close"
            type="button"
            aria-label="Close gallery">&times;</button>
        </header>

        <div class="gallery-grid" aria-live="polite"></div>

        <p class="gallery-empty" hidden>
          No gallery images have been added to this category yet.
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
    const emptyMessage = $(".gallery-empty", galleryRoot);
    const viewer = $(".gallery-viewer", galleryRoot);
    const viewerImage = $(".viewer-image", galleryRoot);
    const viewerCaption = $(".viewer-caption", galleryRoot);
    const viewerCount = $(".viewer-count", galleryRoot);

    function openGallery(card) {
      const category = card.dataset.category || "";
      galleryHeading.textContent =
        categoryNames[category] || "Portfolio Gallery";

      const cards = $$(".portfolio-item").filter(
        item => item.dataset.category === category
      );

      activeImages = [];

      cards.forEach(categoryCard => {
        $$("img", categoryCard).forEach(img => {
          activeImages.push({
            src: img.currentSrc || img.src,
            alt: img.alt || "Portfolio image",
            caption:
              $(".portfolio-info h3", categoryCard)?.textContent ||
              "Portfolio Project"
          });
        });
      });

      galleryGrid.replaceChildren();

      activeImages.forEach((image, index) => {
        const tile = document.createElement("button");
        tile.className = "gallery-tile";
        tile.type = "button";

        const img = document.createElement("img");
        img.src = image.src;
        img.alt = image.alt;

        const caption = document.createElement("span");
        caption.textContent = image.caption;

        tile.append(img, caption);

        tile.addEventListener("click", () => {
          showViewer(index);
        });

        galleryGrid.appendChild(tile);
      });

      emptyMessage.hidden = activeImages.length > 0;

      galleryRoot.classList.add("is-open");
      galleryRoot.setAttribute("aria-hidden", "false");
      document.body.classList.add("gallery-open");
    }

    function closeGallery() {
      galleryRoot.classList.remove("is-open");
      galleryRoot.setAttribute("aria-hidden", "true");

      viewer.classList.remove("is-open");
      viewer.setAttribute("aria-hidden", "true");

      document.body.classList.remove("gallery-open");
      viewerImage.removeAttribute("src");
    }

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

    portfolioItems.forEach(card => {
      card.addEventListener("click", event => {
        if (event.target.closest("a, button")) return;
        openGallery(card);
      });
    });

    $(".gallery-close", galleryRoot)
      .addEventListener("click", closeGallery);

    $(".viewer-close", galleryRoot)
      .addEventListener("click", hideViewer);

    $(".viewer-prev", galleryRoot)
      .addEventListener("click", () => moveViewer(-1));

    $(".viewer-next", galleryRoot)
      .addEventListener("click", () => moveViewer(1));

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

    // Mobile swipe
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
  }

  // 8. WHATSAPP CONTACT FORM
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

      const message = `
Hello Sharafat Abbas!

I want to discuss a new project.

Name: ${name}
Service: ${service}
Project Details: ${details}
Budget: ${budget}
Deadline: ${deadline}

Please contact me. Thank you!
      `;

      const whatsappURL =
        `https://wa.me/923484228802?text=${encodeURIComponent(message)}`;

      window.open(
        whatsappURL,
        "_blank",
        "noopener,noreferrer"
      );
    });
  }

  // 9. HERO TILT EFFECT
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

  console.log("Sharafat Abbas portfolio initialized.");

  
// ACTIVE NAVBAR HIGHLIGHT
const navbarLinks = document.querySelectorAll(
  '.nav-menu a, #navMenu a, .navbar a[href^="#"]'
);

const sections = document.querySelectorAll("section[id]");

function setActiveLink(id) {
  navbarLinks.forEach(link => {
    const linkId = link.getAttribute("href");

    const isActive = linkId === `#${id}`;

    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

// Click par active highlight
navbarLinks.forEach(link => {
  link.addEventListener("click", () => {
    const id = link.getAttribute("href")?.slice(1);

    if (id) setActiveLink(id);
  });
});

// Scroll par automatically active section
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    const visibleSections = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) =>
        b.intersectionRatio - a.intersectionRatio
      );

    if (visibleSections.length) {
      setActiveLink(visibleSections[0].target.id);
    }
  }, {
    rootMargin: "-25% 0px -60% 0px",
    threshold: [0, 0.2, 0.5, 1]
  });

  sections.forEach(section => sectionObserver.observe(section));
}




});

/* ADMIN LOGIN NAVBAR BUTTON */

.nav-menu .admin-login-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 11px 17px;
    border: 1px solid #c69a43;
    border-radius: 30px;
    color: #c69a43;
    text-decoration: none;
    font-weight: 700;
    font-size: 13px;
    transition: all .3s ease;
}

.nav-menu .admin-login-btn:hover {
    background: #c69a43;
    color: #171717;
    transform: translateY(-2px);
}

.nav-menu .admin-login-btn.active {
    background: #c69a43;
    color: #171717;
}

